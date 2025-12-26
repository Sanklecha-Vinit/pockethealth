<?php
// api/auth_register.php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['message' => 'Method not allowed'], 405);
}

$body = json_input();
$email = trim($body['email'] ?? '');
$password = $body['password'] ?? '';

if (!$email || !$password) {
    json_response(['message' => 'Email and password required'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(['message' => 'Invalid email format'], 400);
}

if (strlen($password) < 6) {
    json_response(['message' => 'Password must be at least 6 characters'], 400);
}

try {
    // Check if already exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        json_response(['message' => 'Email already registered'], 400);
    }

    $hash = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $pdo->prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)");
    $stmt->execute([$email, $hash]);

    json_response(['message' => 'Registered successfully'], 201);
} catch (Exception $e) {
    json_response(['message' => 'Server error'], 500);
}
