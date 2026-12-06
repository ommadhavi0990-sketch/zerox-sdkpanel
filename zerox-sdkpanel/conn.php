<?php
// Database config - values come from Render environment variables (never hard-code secrets here)
$servername = getenv('DB_HOST') ?: 'localhost';
$port       = (int)(getenv('DB_PORT') ?: 3306);
$username   = getenv('DB_USER') ?: '';
$password   = getenv('DB_PASS') ?: '';
$dbname     = getenv('DB_NAME') ?: '';
$useSsl     = getenv('DB_SSL') !== '0'; // TiDB Cloud needs TLS

mysqli_report(MYSQLI_REPORT_OFF);

// Cloud DBs (TiDB serverless etc.) can be slow on the first connect after idle.
// Try up to 3 times with a bounded timeout so the API never hangs forever.
$ok = false;
$conn = null;
for ($zx_try = 1; $zx_try <= 3 && !$ok; $zx_try++) {
    $conn = mysqli_init();
    mysqli_options($conn, MYSQLI_OPT_CONNECT_TIMEOUT, 8);
    if ($useSsl) {
        mysqli_ssl_set($conn, null, null, '/etc/ssl/certs/ca-certificates.crt', null, null);
    }
    $ok = @mysqli_real_connect($conn, $servername, $username, $password, $dbname, $port, null, $useSsl ? MYSQLI_CLIENT_SSL : 0);
    if (!$ok) {
        error_log('DB connect failed (try ' . $zx_try . '): ' . mysqli_connect_error());
        if ($zx_try < 3) { usleep(300000); }
    }
}

if (!$ok) {
    if (defined('ZX_API')) {
        while (ob_get_level() > 0) { ob_end_clean(); }
        header('Content-Type: application/json; charset=utf-8');
        die(json_encode(['status' => 'error', 'server_mode' => 'online', 'reason' => 'Database connection failed']));
    }
    die(json_encode(['status' => 'fail', 'reason' => 'Database connection failed']));
}
mysqli_set_charset($conn, 'utf8mb4');
?>
