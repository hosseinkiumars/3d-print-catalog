<?php
/**
 * Admin image upload API (chop3d.ir/api/upload.php) — T4.
 *   POST multipart/form-data:
 *     - fields: slug (target product dir), CSRF token in X-CSRF-Token header
 *     - file  : "image" (jpeg/png/webp/gif source)
 * Every accepted image is re-encoded to webp by GD (never stores the raw
 * upload bytes), gets a server-generated filename, and lands in
 * images/products/<slug>/ under the same layout resolution as products.php.
 */

declare(strict_types=1);

require_once __DIR__ . '/lib.php';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB source cap
const MAX_DIMENSION = 4096;                // decode bomb guard
const WEBP_QUALITY = 85;
const ALLOWED_TYPES = [
    'image/jpeg'  => 'jpg',
    'image/png'   => 'png',
    'image/webp'  => 'webp',
    'image/gif'   => 'gif',
];

function images_root(): string
{
    $parent = dirname(__DIR__);
    return is_dir($parent . '/public') ? $parent . '/public/images' : $parent . '/images';
}

function fail(string $code, int $status = 400): void
{
    json_response($status, ['ok' => false, 'error' => $code]);
}

start_admin_session();
require_admin_session();
enforce_idle_timeout();
$_SESSION['last_activity'] = time();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['ok' => false, 'error' => 'method_not_allowed']);
}
require_csrf();

$slug = $_POST['slug'] ?? '';
if (!is_string($slug) || !preg_match('/^[a-z0-9][a-z0-9_-]{0,63}$/', $slug)) {
    fail('invalid_slug');
}

$f = $_FILES['image'] ?? null;
if ($f === null || is_array($f['name'] ?? null) || ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    fail('upload_error');
}
if (($f['size'] ?? 0) < 1 || $f['size'] > MAX_UPLOAD_BYTES) {
    fail('file_too_large', 413);
}
if (!is_uploaded_file($f['tmp_name'])) {
    fail('upload_error');
}

// Real content sniff — trust nothing from the client (name/extension/type).
$info = @getimagesize($f['tmp_name']);
$mime = $info === false ? null : ($info['mime'] ?? null);
if ($mime === null || !isset(ALLOWED_TYPES[$mime])) {
    fail('unsupported_type', 415);
}
[$width, $height] = $info;
if ($width < 1 || $height < 1 || $width > MAX_DIMENSION || $height > MAX_DIMENSION) {
    fail('invalid_dimensions');
}

// Decode via GD. Re-encoding destroys any embedded payload (webp shells, etc.).
switch ($mime) {
    case 'image/jpeg': $img = @imagecreatefromjpeg($f['tmp_name']); break;
    case 'image/png':  $img = @imagecreatefrompng($f['tmp_name']); break;
    case 'image/webp': $img = @imagecreatefromwebp($f['tmp_name']); break;
    case 'image/gif':  $img = @imagecreatefromgif($f['tmp_name']); break;
}
if ($img === false) {
    fail('unsupported_type', 415);
}

// Preserve PNG transparency through the re-encode.
if (in_array($mime, ['image/png', 'image/gif', 'image/webp'], true)) {
    imagepalettetotruecolor($img);
    imagealphablending($img, false);
    imagesavealpha($img, true);
}

$dir = images_root() . '/products/' . $slug;
if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
    imagedestroy($img);
    json_response(500, ['ok' => false, 'error' => 'server_error']);
}

// Server-generated name only: <slug>-<random>.webp — never the client's name.
$name = $slug . '-' . bin2hex(random_bytes(6)) . '.webp';
$outPath = $dir . '/' . $name;
$ok = imagewebp($img, $outPath, WEBP_QUALITY);
imagedestroy($img);
if ($ok === false) {
    @unlink($outPath);
    json_response(500, ['ok' => false, 'error' => 'server_error']);
}
chmod($outPath, 0644);

// Public URL is layout-independent: both layouts serve /images/products/...
json_response(200, [
    'ok'   => true,
    'path' => "/images/products/{$slug}/{$name}",
    'size' => filesize($outPath),
]);
