<?php
// POST /inquiry.php   saves a contact message or a call booking, then emails the team.
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';

et_cors();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') et_json(['ok' => false, 'error' => 'method'], 405);

// ---- read the body (JSON only, small) ----
$raw = file_get_contents('php://input', false, null, 0, 20001);
if ($raw === false || strlen($raw) > 20000) et_json(['ok' => false, 'error' => 'too_large'], 413);
$in = json_decode($raw, true);
if (!is_array($in)) et_json(['ok' => false, 'error' => 'invalid'], 422);

// ---- spam trap: bots fill the hidden field. Pretend it worked, save nothing ----
if (!empty($in['website'])) et_json(['ok' => true]);

$cfg = et_config();
$str = static fn($k, $max) => mb_substr(trim((string)($in[$k] ?? '')), 0, $max);

$kind = $str('kind', 10);
$name = $str('name', 80);
$email = $str('email', 120);
$phone = $str('phone', 25);
$message = $str('message', 2000);
$day = $str('day', 10);
$time = $str('time', 10);

// ---- validate ----
$bad = static fn(string $why) => et_json(['ok' => false, 'error' => 'invalid', 'field' => $why], 422);
if (!in_array($kind, ['contact', 'booking'], true)) $bad('kind');
if (mb_strlen($name) < 2) $bad('name');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $bad('email');
if ($phone !== '' && !preg_match('/^[0-9+() \-]{6,25}$/', $phone)) $bad('phone');
if ($kind === 'contact' && mb_strlen($message) < 5) $bad('message');
// links in the message are the most common spam sign
if (preg_match_all('~https?://|www\.~i', $message) > 2) $bad('message');

if ($kind === 'booking') {
    $b = $cfg['booking'] ?? ['days' => [1, 2, 3, 4, 5, 6], 'slots' => [], 'max_days_ahead' => 45];
    $tz = new DateTimeZone('Asia/Karachi');
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', $day, $tz);
    if (!$d || $d->format('Y-m-d') !== $day) $bad('day');
    $today = new DateTimeImmutable('today', $tz);
    if ($d < $today->modify('-1 day') || $d > $today->modify('+' . (int)($b['max_days_ahead'] ?? 45) . ' days')) $bad('day');
    if (!in_array((int)$d->format('w'), $b['days'], true)) $bad('day');
    if (!in_array($time, $b['slots'], true)) $bad('time');
} else {
    $day = $time = '';
}

// ---- rate limit: one message per 20 seconds and 6 per hour, per visitor ----
$pdo = et_db();
$ip = et_ip_hash();
$cnt = static function (string $since) use ($pdo, $ip): int {
    $s = $pdo->prepare('SELECT COUNT(*) FROM inquiries WHERE ip_hash = ? AND created_at >= ?');
    $s->execute([$ip, $since]);
    return (int)$s->fetchColumn();
};
if ($cnt(gmdate('Y-m-d H:i:s', time() - 20)) >= 1 || $cnt(gmdate('Y-m-d H:i:s', time() - 3600)) >= 6) {
    et_json(['ok' => false, 'error' => 'rate_limited'], 429);
}

// ---- save ----
$ua = mb_substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 255);
try {
    $pdo->beginTransaction();
    $ins = $pdo->prepare('INSERT INTO inquiries (kind, name, email, phone, message, slot_day, slot_time, status, ip_hash, user_agent, created_at)
                          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $ins->execute([$kind, $name, $email, $phone ?: null, $message ?: null, $day ?: null, $time ?: null, 'new', $ip, $ua ?: null, et_now()]);
    $id = (int)$pdo->lastInsertId();
    if ($kind === 'booking') {
        $lock = $pdo->prepare('INSERT INTO slots_taken (slot_day, slot_time, inquiry_id) VALUES (?, ?, ?)');
        $lock->execute([$day, $time, $id]); // fails if somebody already holds this time
    }
    $pdo->commit();
} catch (PDOException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    if ($e->getCode() === '23000' || stripos($e->getMessage(), 'UNIQUE') !== false || stripos($e->getMessage(), 'Duplicate') !== false) {
        et_json(['ok' => false, 'error' => 'slot_taken'], 409);
    }
    error_log('eTricks save error: ' . $e->getMessage());
    et_json(['ok' => false, 'error' => 'server'], 500);
}

// ---- tell the team (the inquiry is already safe in the database even if this fails) ----
$notify = $cfg['notify_email'] ?? '';
if ($notify !== '') {
    $label = $kind === 'booking' ? "Call request: $day, $time PKT ($name)" : "New enquiry from $name";
    $body = "$label\n\nName: $name\nEmail: $email\nPhone: " . ($phone ?: 'Not provided') . "\n"
        . ($kind === 'booking' ? "Preferred day: $day\nPreferred time: $time (Pakistan time)\n" : '')
        . "\nMessage:\n" . ($message ?: 'No message') . "\n\nOpen the admin page to reply or mark it done.\n";
    et_send_mail($notify, $label, $body, $email);
}
// Optional: confirmation to the visitor (off by default, see config.sample.php).
if ($kind === 'booking' && !empty($cfg['confirm_to_visitor'])) {
    et_send_mail($email, 'We received your call request | eTricks',
        "Hi $name,\n\nThank you. We received your request for $day at $time (Pakistan time).\nWe will confirm it by email or WhatsApp shortly.\n\neTricks\n");
}

et_json(['ok' => true, 'id' => $id]);
