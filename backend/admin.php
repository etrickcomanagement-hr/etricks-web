<?php
// The inbox: all enquiries and call bookings in one list. Password protected.
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';

header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
header('X-Robots-Tag: noindex, nofollow');

$cfg = et_config();
$hashFile = ET_ROOT . '/data/admin.hash.php'; // a .php file, so it can never be downloaded as text

/* ---------- session (secure cookie, short life) ---------- */
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_name('et_admin');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
session_start();
if (isset($_SESSION['last']) && time() - $_SESSION['last'] > 7200) { $_SESSION = []; } // 2 hours idle
$_SESSION['last'] = time();
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(24));
$csrf = $_SESSION['csrf'];

/* ---------- tiny page layout ---------- */
function page(string $title, string $body): never
{
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'
        . '<title>' . et_h($title) . ' | eTricks inbox</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:#070807;color:#eceee6;font:16px/1.5 system-ui,Segoe UI,Roboto,sans-serif;padding:20px}
.wrap{max-width:1100px;margin:0 auto}h1{font-size:1.6rem;margin:0 0 4px}a{color:#b6ff00}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px}
.card{background:#101210;border:1px solid #262a22;border-radius:16px;padding:18px;margin-bottom:12px}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
input,select,button{font:inherit;color:#eceee6;background:#0b0c0a;border:1px solid #333a2c;border-radius:10px;padding:10px 12px}
button,.btn{background:#b6ff00;color:#050505;border:0;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block;padding:10px 16px;border-radius:999px}
button.ghost,.btn.ghost{background:none;color:#eceee6;border:1px solid #333a2c}button.danger{background:#ff5a5a;color:#fff}
.pill{display:inline-block;padding:2px 10px;border-radius:999px;font-size:.78rem;border:1px solid #333a2c;color:#c4c8bb}
.pill.new{background:#b6ff00;color:#050505;border-color:#b6ff00}.pill.booking{border-color:#b6ff00;color:#b6ff00}
.meta{color:#8f9488;font-size:.88rem}.msg{white-space:pre-wrap;margin:10px 0;color:#d6dacc}
.err{color:#ff8a8a}.ok{color:#b6ff00}form.inline{display:inline}
details summary{cursor:pointer;color:#b6ff00;margin-top:6px}
</style></head><body><div class="wrap">' . $body . '</div></body></html>';
    exit;
}

$ip = et_ip_hash();
$pdo = null;

/* ---------- first run: choose the password ---------- */
if (!is_file($hashFile)) {
    $token = (string)($cfg['setup_token'] ?? '');
    $msg = '';
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        $okToken = $token !== '' && hash_equals($token, (string)($_POST['token'] ?? ''));
        $p1 = (string)($_POST['pass'] ?? '');
        if (!$okToken) $msg = 'The setup token is wrong.';
        elseif (strlen($p1) < 12) $msg = 'Use at least 12 characters.';
        elseif ($p1 !== (string)($_POST['pass2'] ?? '')) $msg = 'The two passwords do not match.';
        else {
            $dir = dirname($hashFile);
            if (!is_dir($dir)) mkdir($dir, 0750, true);
            file_put_contents($dir . '/.htaccess', "Require all denied\n");
            file_put_contents($hashFile, '<?php return ' . var_export(['hash' => password_hash($p1, PASSWORD_DEFAULT)], true) . ";
", LOCK_EX);
            if (function_exists('opcache_invalidate')) @opcache_invalidate($hashFile, true);
            @chmod($hashFile, 0640);
            header('Location: admin.php');
            exit;
        }
    }
    page('Set up', '<div class="card"><h1>Create your inbox password</h1><p class="meta">One time only. The setup token is the <b>setup_token</b> line in your config.php.</p>'
        . ($msg ? '<p class="err">' . et_h($msg) . '</p>' : '')
        . '<form method="post" class="row" style="flex-direction:column;align-items:stretch;max-width:380px">'
        . '<input name="token" placeholder="Setup token" autocomplete="off" required>'
        . '<input name="pass" type="password" placeholder="New password (12+ characters)" autocomplete="new-password" required>'
        . '<input name="pass2" type="password" placeholder="Repeat the password" autocomplete="new-password" required>'
        . '<button>Save password</button></form></div>');
}

/* ---------- login ---------- */
if (empty($_SESSION['in'])) {
    $pdo = et_db();
    $msg = '';
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        $st = $pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE ip_hash = ? AND at_time >= ?');
        $st->execute([$ip, gmdate('Y-m-d H:i:s', time() - 900)]);
        if ((int)$st->fetchColumn() >= 5) {
            $msg = 'Too many attempts. Please wait 15 minutes.';
        } else {
            $h = (string)((require $hashFile)['hash'] ?? '');
            if ($h !== '' && hash_equals($csrf, (string)($_POST['csrf'] ?? '')) && password_verify((string)($_POST['pass'] ?? ''), $h)) {
                session_regenerate_id(true);
                $_SESSION['in'] = true; $_SESSION['last'] = time();
                $_SESSION['csrf'] = bin2hex(random_bytes(24));
                header('Location: admin.php');
                exit;
            }
            $pdo->prepare('INSERT INTO login_attempts (ip_hash, at_time) VALUES (?, ?)')->execute([$ip, et_now()]);
            usleep(600000);
            $msg = 'Wrong password.';
        }
    }
    page('Sign in', '<div class="card"><h1>eTricks inbox</h1><p class="meta">Sign in to see enquiries and call bookings.</p>'
        . ($msg ? '<p class="err">' . et_h($msg) . '</p>' : '')
        . '<form method="post" class="row"><input type="hidden" name="csrf" value="' . et_h($csrf) . '">'
        . '<input name="pass" type="password" placeholder="Password" autocomplete="current-password" required autofocus><button>Sign in</button></form></div>');
}

/* ---------- signed in ---------- */
$pdo = et_db();
$statuses = ['new', 'contacted', 'done', 'spam', 'cancelled'];

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!hash_equals($csrf, (string)($_POST['csrf'] ?? ''))) { http_response_code(400); page('Error', '<div class="card err">The page expired. Go back and try again.</div>'); }
    $act = (string)($_POST['a'] ?? '');
    $id = (int)($_POST['id'] ?? 0);
    if ($act === 'logout') { $_SESSION = []; session_destroy(); header('Location: admin.php'); exit; }
    if ($act === 'status' && $id > 0 && in_array($_POST['status'] ?? '', $statuses, true)) {
        $pdo->prepare('UPDATE inquiries SET status = ? WHERE id = ?')->execute([$_POST['status'], $id]);
        if (in_array($_POST['status'], ['cancelled', 'spam'], true)) { // free the time again
            $pdo->prepare('DELETE FROM slots_taken WHERE inquiry_id = ?')->execute([$id]);
        }
    } elseif ($act === 'delete' && $id > 0) {
        $pdo->prepare('DELETE FROM slots_taken WHERE inquiry_id = ?')->execute([$id]);
        $pdo->prepare('DELETE FROM inquiries WHERE id = ?')->execute([$id]);
    }
    header('Location: admin.php?' . http_build_query(array_filter(['kind' => $_POST['rk'] ?? '', 'status' => $_POST['rs'] ?? '', 'p' => $_POST['rp'] ?? ''])));
    exit;
}

$fk = in_array($_GET['kind'] ?? '', ['contact', 'booking'], true) ? $_GET['kind'] : '';
$fs = in_array($_GET['status'] ?? '', $statuses, true) ? $_GET['status'] : '';
$where = []; $args = [];
if ($fk !== '') { $where[] = 'kind = ?'; $args[] = $fk; }
if ($fs !== '') { $where[] = 'status = ?'; $args[] = $fs; }
$w = $where ? 'WHERE ' . implode(' AND ', $where) : '';

/* CSV download for Excel / Google Sheets. Cells that start with = + - @ are neutralised. */
if (($_GET['a'] ?? '') === 'export') {
    $st = $pdo->prepare("SELECT id, created_at, kind, status, name, email, phone, slot_day, slot_time, message FROM inquiries $w ORDER BY id DESC");
    $st->execute($args);
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="etricks-inquiries-' . gmdate('Y-m-d') . '.csv"');
    $o = fopen('php://output', 'w');
    fwrite($o, "\xEF\xBB\xBF");
    fputcsv($o, ['ID', 'Received (UTC)', 'Type', 'Status', 'Name', 'Email', 'Phone', 'Day', 'Time (PKT)', 'Message'], ',', '"', '');
    foreach ($st->fetchAll() as $r) {
        fputcsv($o, array_map(static fn($v) => preg_match('/^[=+\-@\t\r]/', (string)$v) ? "'" . $v : (string)$v, array_values($r)), ',', '"', '');
    }
    exit;
}

$per = 40;
$pg = max(1, (int)($_GET['p'] ?? 1));
$st = $pdo->prepare("SELECT COUNT(*) FROM inquiries $w"); $st->execute($args);
$total = (int)$st->fetchColumn();
$st = $pdo->prepare("SELECT * FROM inquiries $w ORDER BY id DESC LIMIT $per OFFSET " . (($pg - 1) * $per));
$st->execute($args);
$rows = $st->fetchAll();
$newCount = (int)$pdo->query("SELECT COUNT(*) FROM inquiries WHERE status = 'new'")->fetchColumn();
$tz = new DateTimeZone('Asia/Karachi');

$q = static fn(array $o) => 'admin.php?' . http_build_query(array_filter(array_merge(['kind' => $fk, 'status' => $fs], $o)));
$html = '<div class="top"><div><h1>Inbox</h1><div class="meta">' . $total . ' shown · ' . $newCount . ' new · times shown in Pakistan time</div></div>'
    . '<div class="row"><a class="btn ghost" href="' . et_h($q(['a' => 'export'])) . '">Download CSV</a>'
    . '<form method="post" class="inline"><input type="hidden" name="csrf" value="' . et_h($csrf) . '"><input type="hidden" name="a" value="logout"><button class="ghost">Sign out</button></form></div></div>'
    . '<div class="card row"><span class="meta">Show:</span>';
foreach ([['', 'Everything'], ['contact', 'Enquiries'], ['booking', 'Call bookings']] as [$k, $l]) $html .= '<a class="pill' . ($fk === $k ? ' new' : '') . '" href="' . et_h($q(['kind' => $k, 'p' => ''])) . '">' . $l . '</a>';
$html .= '<span class="meta">·</span>';
foreach (array_merge([''], $statuses) as $s) $html .= '<a class="pill' . ($fs === $s ? ' new' : '') . '" href="' . et_h($q(['status' => $s, 'p' => ''])) . '">' . ($s === '' ? 'Any status' : ucfirst($s)) . '</a>';
$html .= '</div>';

if (!$rows) $html .= '<div class="card meta">Nothing here yet.</div>';
foreach ($rows as $r) {
    $when = (new DateTimeImmutable($r['created_at'], new DateTimeZone('UTC')))->setTimezone($tz)->format('D j M Y, g:i A');
    $html .= '<div class="card"><div class="row"><b>' . et_h($r['name']) . '</b>'
        . '<span class="pill ' . ($r['kind'] === 'booking' ? 'booking' : '') . '">' . ($r['kind'] === 'booking' ? 'Call booking' : 'Enquiry') . '</span>'
        . '<span class="pill ' . ($r['status'] === 'new' ? 'new' : '') . '">' . et_h(ucfirst($r['status'])) . '</span>'
        . '<span class="meta">#' . (int)$r['id'] . ' · ' . et_h($when) . '</span></div>';
    if ($r['kind'] === 'booking') $html .= '<div class="ok" style="margin-top:6px">' . et_h($r['slot_day'] . ' at ' . $r['slot_time']) . ' (Pakistan time)</div>';
    $html .= '<div class="meta" style="margin-top:6px"><a href="mailto:' . et_h($r['email']) . '">' . et_h($r['email']) . '</a>';
    if ($r['phone']) $html .= ' · <a href="https://wa.me/' . et_h(preg_replace('/\D+/', '', (string)$r['phone'])) . '">' . et_h($r['phone']) . '</a>';
    $html .= '</div>';
    if ($r['message']) $html .= '<div class="msg">' . et_h($r['message']) . '</div>';
    $html .= '<form method="post" class="row" style="margin-top:8px"><input type="hidden" name="csrf" value="' . et_h($csrf) . '"><input type="hidden" name="id" value="' . (int)$r['id'] . '">'
        . '<input type="hidden" name="rk" value="' . et_h($fk) . '"><input type="hidden" name="rs" value="' . et_h($fs) . '"><input type="hidden" name="rp" value="' . $pg . '">'
        . '<select name="status">';
    foreach ($statuses as $s) $html .= '<option value="' . $s . '"' . ($r['status'] === $s ? ' selected' : '') . '>' . ucfirst($s) . '</option>';
    $html .= '</select><button name="a" value="status" class="ghost">Update</button>'
        . '<button name="a" value="delete" class="danger" onclick="return confirm(\'Delete this for good?\')">Delete</button></form></div>';
}
$pages = (int)ceil($total / $per);
if ($pages > 1) {
    $html .= '<div class="row">';
    if ($pg > 1) $html .= '<a class="btn ghost" href="' . et_h($q(['p' => $pg - 1])) . '">← Newer</a>';
    $html .= '<span class="meta">Page ' . $pg . ' of ' . $pages . '</span>';
    if ($pg < $pages) $html .= '<a class="btn ghost" href="' . et_h($q(['p' => $pg + 1])) . '">Older →</a>';
    $html .= '</div>';
}
page('Inbox', $html);
