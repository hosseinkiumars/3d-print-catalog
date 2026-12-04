<?php
/**
 * Admin products API (chop3d.ir /api/products.php) — T3.
 *   GET  ?action=list                      -> products.json contents
 *   POST {action:"save", product:{...}}    -> create or update one product
 *   POST {action:"delete", id: N}          -> delete one product
 * All mutating requests require an admin session + X-CSRF-Token header.
 *
 * Write protocol (plan section 4):
 *   flock() exclusive lock -> validate full schema -> write temp file ->
 *   atomic rename() over the live file -> timestamped backup copy in
 *   api/backups/ kept for the last 30 writes.
 */

declare(strict_types=1);

require_once __DIR__ . '/lib.php';

const ALLOWED_CATEGORIES = ['art', 'engineering'];
const BACKUP_KEEP = 30;

/** products.json sits in public/: sibling dir in the repo, parent dir on cPanel. */
function products_json_path(): string
{
    $parent = dirname(__DIR__);
    return is_dir($parent . '/public') ? $parent . '/public/products.json' : $parent . '/products.json';
}

function backups_dir(): string
{
    return __DIR__ . '/backups';
}

/** Validate one product array; returns normalized product or null. */
function validate_product(array $p): ?array
{
    $id = filter_var($p['id'] ?? null, FILTER_VALIDATE_INT);
    if ($id === false || $id < 1) {
        return null;
    }
    foreach (['name', 'description', 'fulldesc'] as $field) {
        if (!isset($p[$field]) || !is_string($p[$field])) {
            return null;
        }
    }
    $name = trim($p['name']);
    // Byte cap (no mbstring dependency); UTF-8 Persian names are ~2-3 bytes/char.
    if ($name === '' || strlen($name) > 800) {
        return null;
    }
    if (!in_array($p['category'] ?? null, ALLOWED_CATEGORIES, true)) {
        return null;
    }
    if (!isset($p['images']) || !is_array($p['images']) || $p['images'] === []) {
        return null;
    }
    $images = [];
    foreach ($p['images'] as $img) {
        // Server-generated paths only: /images/products/<slug>/<file>.<image ext>
        // Filename chars relaxed (spaces/parens exist in current server data),
        // but no '..' segments and only real image extensions (no .php).
        if (!is_string($img) || !preg_match('#^/images/products/[^/]+/[^/]+\.(webp|jpe?g|png)$#i', $img)
            || str_contains($img, '..')) {
            return null;
        }
        $images[] = $img;
    }
    return [
        'id'          => $id,
        'name'        => $name,
        'category'    => $p['category'],
        'description' => $p['description'],
        'fulldesc'    => $p['fulldesc'],
        'images'      => $images,
    ];
}

/** Validate whole list: sequential JSON array, unique ids, normalized products. */
function validate_products(array $list): ?array
{
    $seen = [];
    $out = [];
    foreach ($list as $p) {
        if (!is_array($p) || ($v = validate_product($p)) === null) {
            return null;
        }
        if (isset($seen[$v['id']])) {
            return null;
        }
        $seen[$v['id']] = true;
        $out[] = $v;
    }
    return $out;
}

/**
 * Atomically write products.json under an exclusive lock, keeping a
 * timestamped backup of the previous content. Returns old content or null.
 */
function write_products_locked(array $newList): ?string
{
    $path = products_json_path();
    $dir = dirname($path);
    if (!is_file($path) && !is_dir($dir)) {
        json_response(500, ['ok' => false, 'error' => 'server_error']);
    }
    $fp = fopen($path . '.lock', 'c');
    if ($fp === false || !flock($fp, LOCK_EX)) {
        json_response(500, ['ok' => false, 'error' => 'server_error']);
    }
    $old = is_file($path) ? (string) file_get_contents($path) : null;

    $json = json_encode(array_values($newList), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $tmp = tempnam($dir, '.products-');
    if ($json === false || $tmp === false || file_put_contents($tmp, $json . "\n", LOCK_EX) === false) {
        flock($fp, LOCK_UN);
        fclose($fp);
        json_response(500, ['ok' => false, 'error' => 'server_error']);
    }
    chmod($tmp, 0644);
    if (!rename($tmp, $path)) { // atomic on same filesystem
        @unlink($tmp);
        flock($fp, LOCK_UN);
        fclose($fp);
        json_response(500, ['ok' => false, 'error' => 'server_error']);
    }

    if ($old !== null) {
        $bdir = backups_dir();
        if (!is_dir($bdir)) {
            @mkdir($bdir, 0700, true);
        }
        // Random suffix: multiple writes can land in the same second and
        // would otherwise overwrite each other's backups.
        $backup = $bdir . '/products-' . date('Ymd-His') . '-' . bin2hex(random_bytes(4)) . '.json';
        if (is_dir($bdir) && @file_put_contents($backup, $old, LOCK_EX) !== false) {
            chmod($backup, 0640);
            prune_backups($bdir);
        }
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    return $old;
}

/** Keep only the newest BACKUP_KEEP backup files. */
function prune_backups(string $bdir): void
{
    $files = glob($bdir . '/products-*.json') ?: [];
    sort($files);
    while (count($files) > BACKUP_KEEP) {
        @unlink(array_shift($files));
    }
}

function read_products_or_fail(): array
{
    $path = products_json_path();
    if (!is_file($path)) {
        json_response(500, ['ok' => false, 'error' => 'server_error']);
    }
    $fp = fopen($path, 'r');
    if ($fp === false || !flock($fp, LOCK_SH)) {
        json_response(500, ['ok' => false, 'error' => 'server_error']);
    }
    $raw = stream_get_contents($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    $list = json_decode((string) $raw, true);
    if (!is_array($list) || ($v = validate_products($list)) === null) {
        // Live file invalid: refuse to serve garbage, point admin at backups.
        error_log('chop3d admin: products.json invalid, refusing to serve');
        json_response(500, ['ok' => false, 'error' => 'products_json_invalid']);
    }
    return $v;
}

start_admin_session();
require_admin_session();
enforce_idle_timeout();
$_SESSION['last_activity'] = time();

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? json_input()['action'] ?? null;

if ($method === 'GET' && $action === 'list') {
    json_response(200, ['ok' => true, 'products' => read_products_or_fail()]);
}

if ($method === 'POST') {
    require_csrf();
    $input = json_input();
    $action = $action ?? ($input['action'] ?? null);

    if ($action === 'save') {
        $product = $input['product'] ?? null;
        if (!is_array($product) || ($new = validate_product($product)) === null) {
            json_response(400, ['ok' => false, 'error' => 'invalid_product']);
        }
        $list = read_products_or_fail();
        $updated = false;
        foreach ($list as $i => $p) {
            if ($p['id'] === $new['id']) {
                $list[$i] = $new;
                $updated = true;
                break;
            }
        }
        if (!$updated) {
            $list[] = $new;
        }
        write_products_locked($list);
        json_response(200, ['ok' => true, 'created' => !$updated, 'products' => $list]);
    }

    if ($action === 'delete') {
        $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
        if ($id === false || $id < 1) {
            json_response(400, ['ok' => false, 'error' => 'invalid_id']);
        }
        $list = read_products_or_fail();
        $kept = array_values(array_filter($list, fn($p) => $p['id'] !== $id));
        if (count($kept) === count($list)) {
            json_response(404, ['ok' => false, 'error' => 'not_found']);
        }
        write_products_locked($kept);
        json_response(200, ['ok' => true, 'products' => $kept]);
    }

    json_response(400, ['ok' => false, 'error' => 'bad_request']);
}

json_response(405, ['ok' => false, 'error' => 'method_not_allowed']);
