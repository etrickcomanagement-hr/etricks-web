<?php
// Shared code for the eTricks backend: config, database, CORS, helpers.
// Nothing in this folder is reachable from the web (see .htaccess).
declare(strict_types=1);

const ET_ROOT = __DIR__ . '/..';

/* ---------- config ---------- */
function et_config(): array
{
    static $c = null;
    if ($c !== null) return $c;
    $f = ET_ROOT . '/config.php';
    if (!is_file($f)) et_json(['ok' => false, 'error' => 'not_configured'], 500);
    $c = require $f;
    return $c;
}

/* ---------- responses ---------- */
function et_json(array $data, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/* ---------- CORS: only the real website may call the API from a browser ---------- */
function et_cors(): void
{
    header('Vary: Origin');
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') return; // not a browser cross-site call (curl, server to server)
    $allowed = et_config()['allowed_origins'] ?? [];
    if (!in_array($origin, $allowed, true)) {
        et_json(['ok' => false, 'error' => 'origin_not_allowed'], 403);
    }
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 600');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

/* ---------- database ---------- */
function et_db(): PDO
{
    static $pdo = null;
    if ($pdo !== null) return $pdo;
    $db = et_config()['db'] ?? [];
    $driver = $db['driver'] ?? 'mysql';
    try {
        if ($driver === 'sqlite') { // only used for local testing
            $pdo = new PDO('sqlite:' . $db['path']);
        } else {
            $dsn = 'mysql:host=' . ($db['host'] ?? 'localhost') . ';dbname=' . $db['name'] . ';charset=utf8mb4';
            $pdo = new PDO($dsn, $db['user'], $db['pass']);
        }
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
        et_schema($pdo, $driver);
    } catch (Throwable $e) {
        error_log('eTricks db error: ' . $e->getMessage());
        et_json(['ok' => false, 'error' => 'server'], 500);
    }
    return $pdo;
}

// Creates the tables the first time. Safe to run every time.
function et_schema(PDO $pdo, string $driver): void
{
    $id = $driver === 'sqlite' ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT UNSIGNED AUTO_INCREMENT PRIMARY KEY';
    $tail = $driver === 'sqlite' ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    $pdo->exec("CREATE TABLE IF NOT EXISTS inquiries (
        id $id,
        kind VARCHAR(10) NOT NULL,
        name VARCHAR(80) NOT NULL,
        email VARCHAR(120) NOT NULL,
        phone VARCHAR(25) NULL,
        message TEXT NULL,
        slot_day VARCHAR(10) NULL,
        slot_time VARCHAR(10) NULL,
        status VARCHAR(12) NOT NULL DEFAULT 'new',
        ip_hash CHAR(64) NOT NULL,
        user_agent VARCHAR(255) NULL,
        created_at VARCHAR(19) NOT NULL
    )$tail");
    // One row per booked time. The primary key is what stops two people booking the same time.
    $pdo->exec("CREATE TABLE IF NOT EXISTS slots_taken (
        slot_day VARCHAR(10) NOT NULL,
        slot_time VARCHAR(10) NOT NULL,
        inquiry_id INT NOT NULL,
        PRIMARY KEY (slot_day, slot_time)
    )$tail");
    $pdo->exec("CREATE TABLE IF NOT EXISTS login_attempts (
        id $id,
        ip_hash CHAR(64) NOT NULL,
        at_time VARCHAR(19) NOT NULL
    )$tail");
}

/* ---------- small helpers ---------- */
function et_now(): string { return gmdate('Y-m-d H:i:s'); }

// We never store the visitor's real IP, only a salted fingerprint, used for rate limits.
function et_ip_hash(): string
{
    $salt = et_config()['ip_salt'] ?? 'change-me';
    return hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0') . '|' . $salt);
}

function et_h(?string $s): string { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

// Strip anything that could inject extra email headers.
function et_header_safe(string $s): string { return trim(preg_replace('/[\r\n\0]+/', ' ', $s) ?? ''); }

function et_send_mail(string $to, string $subject, string $body, ?string $replyTo = null): bool
{
    $cfg = et_config();
    if (empty($cfg['mail_enabled'])) return false;
    $from = et_header_safe($cfg['mail_from'] ?? $to);
    $headers = [
        'From: eTricks Website <' . $from . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
    ];
    if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) $headers[] = 'Reply-To: ' . et_header_safe($replyTo);
    $subject = '=?UTF-8?B?' . base64_encode(et_header_safe($subject)) . '?=';
    $ok = @mail($to, $subject, $body, implode("\r\n", $headers));
    if (!$ok) error_log('eTricks: mail() failed for ' . $to);
    return $ok;
}
