<?php
// =====================================================================
// connect.php - ZEROX SDK PANEL : Android SDK (nk.java) API endpoint
//   * POST (or GET with user_key / key / act)  -> PURE JSON only
//   * Plain browser GET with no params          -> welcome page (HTML)
// =====================================================================

$zx_is_api = ($_SERVER['REQUEST_METHOD'] === 'POST')
    || isset($_GET['user_key']) || isset($_GET['key']) || isset($_GET['act']);

if (!$zx_is_api) {
    zx_welcome_page();
    exit;
}

// ---------- API MODE: nothing except JSON may ever leave this script ----------
define('ZX_API', 1);
ob_start();                                   // swallow any stray output / notices
@ini_set('display_errors', '0');
@ini_set('html_errors', '0');
error_reporting(0);
date_default_timezone_set('Asia/Kolkata');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');
set_error_handler(function () { return true; });

// ---------- fast ping (no DB) : act=ping ----------
if (($_GET['act'] ?? $_POST['act'] ?? '') === 'ping') {
    echo json_encode(['status' => 'success', 'server_mode' => 'online', 'message' => 'pong']);
    exit;
}

function zx_out(array $data)
{
    while (ob_get_level() > 0) { ob_end_clean(); }
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function zx_err($reason, $mode = 'online')
{
    zx_out(['status' => 'error', 'server_mode' => $mode, 'reason' => $reason]);
}

// any fatal error -> still valid JSON
$GLOBALS['zx_sent'] = false;
register_shutdown_function(function () {
    if (!empty($GLOBALS['zx_sent'])) { return; }   // answer already delivered - never append a 2nd body
    $e = error_get_last();
    if ($e && in_array($e['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        zx_err('Server error. Try again later.');
    }
});

require_once __DIR__ . '/conn.php';
if (!isset($conn) || !$conn) {
    zx_err('Database connection failed');
}

// ---------- read input (form-urlencoded / query / raw JSON) ----------
$in = array_merge($_GET, $_POST);
if (empty($_POST)) {
    $rawBody = file_get_contents('php://input');
    if ($rawBody !== '' && $rawBody !== false) {
        $j = json_decode($rawBody, true);
        if (is_array($j)) { $in = array_merge($in, $j); }
    }
}
$user_key     = trim((string)($in['user_key'] ?? $in['key'] ?? ''));
$package_name = trim((string)($in['package_name'] ?? ''));
$app_name     = trim((string)($in['app_name'] ?? ''));
$device_id    = trim((string)($in['device_id'] ?? ''));
$sdk_version  = trim((string)($in['sdk_version'] ?? ''));
$ip           = $_SERVER['HTTP_CF_CONNECTING_IP']
    ?? (isset($_SERVER['HTTP_X_FORWARDED_FOR']) ? trim(explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0]) : ($_SERVER['REMOTE_ADDR'] ?? ''));

// ---------- 1) SERVER MODE (server_settings) ----------
$serverMode = 'online';
$maintMsg   = '';
$res = $conn->query("SELECT setting_key, setting_value FROM server_settings WHERE setting_key IN ('server_status','server_mode','maintenance_message')");
if ($res) {
    $vals = [];
    while ($r = $res->fetch_assoc()) { $vals[$r['setting_key']] = $r['setting_value']; }
    $m = strtolower(trim($vals['server_status'] ?? ($vals['server_mode'] ?? 'online')));
    if ($m === 'offline' || $m === 'maintenance') { $serverMode = $m; }
    $maintMsg = trim((string)($vals['maintenance_message'] ?? ''));
}
if ($serverMode !== 'online') {
    zx_out([
        'status'      => 'error',
        'server_mode' => $serverMode,
        'message'     => $maintMsg !== '' ? $maintMsg : 'Server is under maintenance. Try again later.'
    ]);
}

// ---------- 2) basic input ----------
if ($user_key === '') {
    zx_err('License key missing');
}

// ---------- 3) license lookup ----------
$stmt = $conn->prepare('SELECT * FROM licenses WHERE license_key = ? LIMIT 1');
if (!$stmt) { zx_err('Server error. Try again later.'); }
$stmt->bind_param('s', $user_key);
$stmt->execute();
$lr  = $stmt->get_result();
$lic = $lr ? $lr->fetch_assoc() : null;
$stmt->close();
if (!$lic) {
    // diagnostic: masked key so the app toast shows WHICH key the SDK really sent
    $mk = strlen($user_key) > 4 ? substr($user_key, 0, 2) . '***' . substr($user_key, -2) : '***';
    zx_err('Invalid license key: not found in panel (sent ' . $mk . ', len ' . strlen($user_key) . ')');
}

// ---------- 4) license checks ----------
if ((int)($lic['blocked_by_server'] ?? 0) === 1 || (int)($lic['force_logout'] ?? 0) === 1) {
    zx_err('License blocked by admin');
}
if ((int)($lic['status'] ?? 0) !== 1) {
    zx_err('License is inactive/disabled in panel');
}

$expiryOut = '';
$expRaw = trim((string)($lic['expiry_date'] ?? ''));
if ($expRaw !== '' && strpos($expRaw, '0000-00-00') !== 0) {
    // The generate/edit forms store a DATE (e.g. 2026-12-31, or 2026-12-31 00:00:00 in a DATETIME column).
    // That means "valid through the END of that day", not "expires at 00:00 of that day".
    if (preg_match('/^\d{4}-\d{2}-\d{2}([ T]00:00(:00)?)?$/', $expRaw)) {
        $expRaw = substr($expRaw, 0, 10) . ' 23:59:59';
    }
    $ts = strtotime($expRaw);
    if ($ts === false) { zx_err('License expiry date is unreadable: ' . $expRaw); }
    if ($ts < time())  { zx_err('License expired on ' . date('Y-m-d H:i:s', $ts)); }
    $expiryOut = date('Y-m-d H:i:s', $ts);          // exact YYYY-MM-DD HH:mm:ss
}

$licPkg = trim((string)($lic['package_name'] ?? ''));
if ($licPkg !== '' && $licPkg !== $package_name) {
    zx_err('This key is not valid for this app (wrong package)');
}

// per-package block set from manage_packages.php
$licId = (int)$lic['id'];
$pk = $conn->prepare('SELECT id FROM activated_packages WHERE license_id = ? AND package_name = ? AND device_id = ? AND is_allowed = 0 LIMIT 1');
if ($pk) {
    $pk->bind_param('iss', $licId, $package_name, $device_id);
    $pk->execute();
    $pr = $pk->get_result();
    if ($pr && $pr->fetch_assoc()) { zx_err('This package is blocked for your key'); }
    $pk->close();
}

// ---------- 5) device check (read only - fast) ----------
$devRow = null;
if ($device_id !== '') {
    $dv = $conn->prepare('SELECT id, status, package_name FROM devices WHERE device_id = ? LIMIT 1');
    if ($dv) {
        $dv->bind_param('s', $device_id);
        $dv->execute();
        $dr = $dv->get_result();
        $devRow = $dr ? $dr->fetch_assoc() : null;
        $dv->close();
    }
    if ($devRow && strtolower((string)$devRow['status']) === 'blocked') {
        zx_err('Your device is blocked');
    }
}

// ---------- 6) SUCCESS ----------
$toggleExpiry = array_key_exists('toggle_expiry', $lic) ? (int)$lic['toggle_expiry'] : ($expiryOut !== '' ? 1 : 0);
$feature1     = array_key_exists('feature1', $lic) ? (int)$lic['feature1'] : 1;
$feature2     = array_key_exists('feature2', $lic) ? (int)$lic['feature2'] : 1;

$zx_body = json_encode([
    'status'        => 'success',
    'server_mode'   => 'online',
    'message'       => 'Sdk Activated Successfully',
    'expiry'        => $expiryOut,
    'toggle_expiry' => $toggleExpiry,
    'feature1'      => $feature1,
    'feature2'      => $feature2
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

// Send the answer to the phone NOW, then do device/usage bookkeeping in the background,
// so the app never waits on slow cloud-DB writes (this was a main cause of app-side timeouts).
ignore_user_abort(true);
while (ob_get_level() > 0) { ob_end_clean(); }
header('Content-Type: application/json; charset=utf-8');
header('Content-Length: ' . strlen($zx_body));
header('Connection: close');
echo $zx_body;
$GLOBALS['zx_sent'] = true;
if (function_exists('fastcgi_finish_request')) {
    fastcgi_finish_request();
} else {
    @flush();
}

// ---------- 7) bookkeeping AFTER response (devices + activated_packages) ----------
if ($device_id !== '') {
    if ($devRow) {
        $up = $conn->prepare("UPDATE devices SET package_name = ?, license_key = ?, ip_address = ?,
            connected_at = IF(status <> 'connected' OR connected_at IS NULL, NOW(), connected_at),
            status = 'connected', last_seen = NOW() WHERE id = ?");
        if ($up) {
            $did = (int)$devRow['id'];
            $up->bind_param('sssi', $package_name, $user_key, $ip, $did);
            $up->execute();
            $up->close();
        }
    } else {
        $ins = $conn->prepare("INSERT INTO devices (device_id, package_name, license_key, ip_address, status, last_seen, connected_at)
            VALUES (?, ?, ?, ?, 'connected', NOW(), NOW())");
        if ($ins) {
            $ins->bind_param('ssss', $device_id, $package_name, $user_key, $ip);
            $ins->execute();
            $ins->close();
        }
    }
    $ap = $conn->prepare('SELECT id FROM activated_packages WHERE license_id = ? AND package_name = ? AND device_id = ? LIMIT 1');
    if ($ap) {
        $ap->bind_param('iss', $licId, $package_name, $device_id);
        $ap->execute();
        $ar = $ap->get_result();
        $apRow = $ar ? $ar->fetch_assoc() : null;
        $ap->close();
        if ($apRow) {
            $au = $conn->prepare('UPDATE activated_packages SET usage_count = usage_count + 1, last_used = NOW(), ip_address = ? WHERE id = ?');
            if ($au) { $aid = (int)$apRow['id']; $au->bind_param('si', $ip, $aid); $au->execute(); $au->close(); }
        } else {
            $ai = $conn->prepare('INSERT INTO activated_packages (license_id, package_name, device_id, ip_address, usage_count, last_used) VALUES (?, ?, ?, ?, 1, NOW())');
            if ($ai) { $ai->bind_param('isss', $licId, $package_name, $device_id, $ip); $ai->execute(); $ai->close(); }
        }
    }
}
exit;

// =====================================================================
// Welcome page (browser only)
// =====================================================================
function zx_welcome_page()
{
    header('Content-Type: text/html; charset=UTF-8');
    ?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ZEROX SDK PANEL</title>
<?php include __DIR__ . '/zx_head.php'; ?>
<style>
.zw{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:36px 16px;gap:30px;text-align:center}
.zw-logo{width:150px;height:150px;border-radius:50%;object-fit:cover;box-shadow:0 0 60px rgba(var(--rgb),.8)}
.zw h1{font-family:'Orbitron',sans-serif;font-size:clamp(2rem,7vw,3.8rem);letter-spacing:.12em;margin:0;background:linear-gradient(90deg,#fff,var(--a),var(--b),#fff);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.zw p{color:rgba(255,255,255,.7);letter-spacing:.16em;margin:6px 0 0;font-size:1.1rem}
.zw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:18px;width:min(980px,100%)}
.zw-card{padding:26px 18px;border-radius:22px;background:linear-gradient(160deg,rgba(24,10,40,.8),rgba(8,3,16,.88));border:1px solid rgba(var(--rgb),.4);box-shadow:0 12px 40px rgba(0,0,0,.55),0 0 28px rgba(var(--rgb),.22);backdrop-filter:blur(16px);transition:.25s}
.zw-card:hover{transform:translateY(-8px);box-shadow:0 18px 50px rgba(0,0,0,.6),0 0 46px rgba(var(--rgb),.55)}
.zw-card b{display:block;font-family:'Orbitron',sans-serif;font-size:1rem;letter-spacing:.08em;color:var(--a);margin-bottom:8px}
.zw-card span{color:rgba(255,255,255,.72);font-size:1rem}
.zw-btn{display:inline-block;padding:15px 44px;border-radius:40px;color:#fff;text-decoration:none;font-family:'Orbitron',sans-serif;letter-spacing:.16em;background:linear-gradient(120deg,var(--b),var(--a));box-shadow:0 0 30px rgba(var(--rgb),.6);transition:.2s}
.zw-btn:hover{transform:translateY(-3px);box-shadow:0 0 50px rgba(var(--rgb),.95);color:#fff}
</style>
</head>
<body>
<div class="zw">
  <img class="zw-logo" src="assets/zerox-logo.png" alt="ZEROX">
  <div><h1>ZEROX SDK PANEL</h1><p>SECURE &bull; FAST &bull; PREMIUM</p></div>
  <div class="zw-grid">
    <div class="zw-card"><b>PREMIUM MODS</b><span>Exclusive features with instant license activation.</span></div>
    <div class="zw-card"><b>ANTI-BAN</b><span>Protected, device-locked key system.</span></div>
    <div class="zw-card"><b>ZERO LAG</b><span>Light, fast API built for smooth gameplay.</span></div>
    <div class="zw-card"><b>LIVE CONTROL</b><span>Block, extend or switch servers in real time.</span></div>
  </div>
  <a class="zw-btn" href="login.php">OPEN PANEL</a>
</div>
<script src="assets/zx-theme.js?v=6"></script>
</body>
</html>
    <?php
}
