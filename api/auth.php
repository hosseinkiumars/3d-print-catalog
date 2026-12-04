<?php
/**
 * Admin auth endpoint (chop3d.ir /api/auth.php).
 * Actions (POST, JSON body or form fields):
 *   { "action": "login",  "password": "..." }
 *   { "action": "logout" }                 (session + CSRF required)
 *   { "action": "session" }                (GET also allowed: is there a live session?)
 * Session check returns { ok, csrf_token } so the client can send X-CSRF-Token
 * on every mutating request to products.php / upload.php.
 */

declare(strict_types=1);

require_once __DIR__ . '/lib.php';

$action = $_GET['action'] ?? json_input()['action'] ?? 'session';
if ($action === 'session') {
    start_admin_session();
    if (empty($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
        json_response(401, ['ok' => false, 'error' => 'unauthorized']);
    }
    enforce_idle_timeout();
    $_SESSION['last_activity'] = time();
    json_response(200, ['ok' => true, 'csrf_token' => $_SESSION['csrf_token']]);
}

if ($action === 'login') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(405, ['ok' => false, 'error' => 'method_not_allowed']);
    }
    start_admin_session();

    $hash = load_password_hash();
    if ($hash === null) {
        // Admin not set up yet — same generic error as a wrong password.
        error_log('chop3d admin: config.php missing or invalid');
        json_response(401, ['ok' => false, 'error' => 'invalid_credentials']);
    }

    rate_limit_check();
    $password = json_input()['password'] ?? '';
    if (!is_string($password) || $password === '' || !password_verify($password, $hash)) {
        rate_limit_record_failure();
        // Small constant penalty to blunt offline-style guessing bursts.
        usleep(200_000);
        json_response(401, ['ok' => false, 'error' => 'invalid_credentials']);
    }
    rate_limit_clear();

    // Fresh session id on privilege change (session fixation defense).
    session_regenerate_id(true);
    $_SESSION['admin_logged_in'] = true;
    $_SESSION['last_activity'] = time();
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    json_response(200, ['ok' => true, 'csrf_token' => $_SESSION['csrf_token']]);
}

if ($action === 'logout') {
    start_admin_session();
    require_admin_session();
    require_csrf();
    session_unset();
    session_destroy();
    json_response(200, ['ok' => true]);
}

json_response(400, ['ok' => false, 'error' => 'bad_request']);
