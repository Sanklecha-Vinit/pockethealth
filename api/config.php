<?php
// api/config.php

error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Origin: *');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// ===== DATABASE =====
$DB_HOST = 'localhost';
$DB_NAME = 'pockethealth';
$DB_USER = 'root';
$DB_PASS = '';

try {
    $pdo = new PDO(
        "mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['message' => 'DB connection failed']);
    exit;
}

// ===== JWT CONFIG =====
define('JWT_SECRET', 'CHANGE_THIS_TO_A_LONG_RANDOM_SECRET_123456');
define('JWT_ALGO', 'HS256');
define('JWT_EXPIRY', 60 * 15); // 15 minutes

// ===== HELPERS =====
function json_input() {
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

function json_response($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data);
    exit;
}
