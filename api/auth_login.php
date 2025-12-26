<?php
// api/auth_login.php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/jwt.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['message' => 'Method not allowed'], 405);
}

$data = json_input();
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (!$email || !$password) {
    json_response(['message' => 'Email and password required'], 400);
}

$stmt = $pdo->prepare("SELECT id, password_hash FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($password, $user['password_hash'])) {
    json_response(['message' => 'Invalid credentials'], 401);
}

// ===== CREATE JWT =====
$token = jwt_encode([
    'user_id' => $user['id'],
    'email'   => $email
]);

json_response([
    'token' => $token,
    'expires_in' => JWT_EXPIRY
]);
