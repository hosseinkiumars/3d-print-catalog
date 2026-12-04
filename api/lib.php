<?php
/**
 * Shared helpers for the chop3d.ir admin API. No framework by design.
 * Fail-closed JSON API: generic error messages, never leak which part failed.
 */

declare(strict_types=1);

// Never print PHP errors to the client (shared hosting safety).
ini_set('display_errors', '0');
error_reporting(E_ALL);

// Reject any client-supplied PHP session id (session fixation via GET/cookie forgery).
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');

const DATA_DIR = __DIR__ . '/data';       // rate-limit state; denied in .htaccess
const RATE_LIMIT_MAX = 5;                 // failed logins per window
const RATE_LIMIT_WINDOW = 600;            // seconds (10 minutes)
const SESSION_IDLE_TIMEOUT = 7200;        // ~2h idle, per plan section 5

function json_response(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function json_input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return $_POST;
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

/** Start the admin session with hardened cookie params. */
function start_admin_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'domain'   => '',
        'secure'   => !empty($_SERVER['HTTPS']),   // cookie over HTTPS only in production
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_name('chop3d_admin');
    session_start();
}

/** Enforce idle timeout on an existing session. */
function enforce_idle_timeout(): void
{
    if (!isset($_SESSION['last_activity'])) {
        return;
    }
    if (time() - (int) $_SESSION['last_activity'] > SESSION_IDLE_TIMEOUT) {
        session_unset();
        session_destroy();
        json_response(401, ['ok' => false, 'error' => 'unauthorized']);
    }
}

/**
 * Simple file-based rate limit on failed logins.
 * State: DATA_DIR/ratelimit.json = {"count": n, "window_start": ts}
 * Locks the state file while updating; fail-closed on storage errors.
 */
function rate_limit_check(): void
{
    if (!is_dir(DATA_DIR) && !mkdir(DATA_DIR, 0700, true)) {
        json_response(500, ['ok' => false, 'error' => 'server_error']);
    }
    $file = DATA_DIR . '/ratelimit.json';
    $fp = fopen($file, 'c+');
    if ($fp === false || !flock($fp, LOCK_EX)) {
        json_response(500, ['ok' => false, 'error' => 'server_error']);
    }
    $state = json_decode((string) stream_get_contents($fp), true);
    if (!is_array($state)) {
        $state = ['count' => 0, 'window_start' => 0];
    }
    $now = time();
    if ($now - (int) $state['window_start'] > RATE_LIMIT_WINDOW) {
        $state = ['count' => 0, 'window_start' => $now];
    }
    if ($state['count'] >= RATE_LIMIT_MAX) {
        flock($fp, LOCK_UN);
        fclose($fp);
        json_response(429, ['ok' => false, 'error' => 'too_many_attempts']);
    }
    // Keep the handle open for rate_limit_record(); caller must not exit first.
    $GLOBALS['ratelimit_fp'] = $fp;
}

/** Record a failed login into the rate-limit window. */
function rate_limit_record_failure(): void
{
    $fp = $GLOBALS['ratelimit_fp'] ?? null;
    if ($fp === null) {
        return;
    }
    rewind($fp); // cursor is at EOF after rate_limit_check()'s read
    $state = json_decode((string) stream_get_contents($fp), true);
    if (!is_array($state) || time() - (int) ($state['window_start'] ?? 0) > RATE_LIMIT_WINDOW) {
        $state = ['count' => 0, 'window_start' => time()];
    }
    $state['count']++;
    rewind($fp);
    ftruncate($fp, 0);
    fwrite($fp, json_encode($state));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    unset($GLOBALS['ratelimit_fp']);
}

/** Clear the rate-limit counter after a successful login. */
function rate_limit_clear(): void
{
    $fp = $GLOBALS['ratelimit_fp'] ?? null;
    if ($fp === null) {
        return;
    }
    rewind($fp);
    ftruncate($fp, 0);
    fwrite($fp, json_encode(['count' => 0, 'window_start' => time()]));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    unset($GLOBALS['ratelimit_fp']);
}

/** CSRF check for mutating requests: X-CSRF-Token header must match session token. */
function require_csrf(): void
{
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (empty($_SESSION['csrf_token']) || !is_string($token)
        || !hash_equals($_SESSION['csrf_token'], $token)) {
        json_response(403, ['ok' => false, 'error' => 'csrf']);
    }
}

/** Require an authenticated admin session, else 401. */
function require_admin_session(): void
{
    if (empty($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
        json_response(401, ['ok' => false, 'error' => 'unauthorized']);
    }
    enforce_idle_timeout();
}

/** Load the password hash from config.php (gitignored). */
function load_password_hash(): ?string
{
    $configFile = __DIR__ . '/config.php';
    if (!is_file($configFile)) {
        return null;
    }
    $config = require $configFile;
    return is_array($config) && isset($config['password_hash']) && is_string($config['password_hash'])
        ? $config['password_hash']
        : null;
}
