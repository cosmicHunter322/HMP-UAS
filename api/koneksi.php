<?php
error_reporting(E_ALL);
ini_set('display_errors', '0');
date_default_timezone_set("Asia/Jakarta");

// PHP 8 melempar exception saat query gagal. Dimatikan supaya error bisa dicek dengan if dan dikirim sebagai JSON.
mysqli_report(MYSQLI_REPORT_OFF);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Konfigurasi XAMPP Lokal:
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "simobile_db";

// Jika pengen deploy ke servernya UBAYA:
// $servername = "localhost";
// $username = "hybrid_160424174";
// $password = "ubaya";
// $dbname = "hybrid_160424174";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Koneksi database gagal: " . $conn->connect_error
    ]);
    exit();
}

$conn->set_charset("utf8mb4");
$conn->query("SET time_zone = '+07:00'");
?>
