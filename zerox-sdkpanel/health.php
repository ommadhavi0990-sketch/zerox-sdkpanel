<?php
// health.php - no login, no DB by default. Use it for:
//   * Render "Health Check Path"  -> /health.php
//   * UptimeRobot / cron-job.org keep-alive ping every 5 min (stops Render free-tier sleep)
//   * quick test from phone browser: https://zerox-sdkpanel.onrender.com/health.php
//   * DB test: /health.php?db=1  (returns only ok/fail + ms, never any secrets)
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$out = ['status' => 'success', 'server_mode' => 'online', 'message' => 'pong', 'time' => date('c')];
if (isset($_GET['db'])) {
    define('ZX_API', 1);
    $t = microtime(true);
    ob_start();
    include __DIR__ . '/conn.php';
    ob_end_clean();
    $out['db'] = (isset($conn) && $conn && @$conn->ping()) ? 'ok' : 'fail';
    $out['db_ms'] = (int)round((microtime(true) - $t) * 1000);
}
echo json_encode($out);
