<?php
// api/logout.php
require_once __DIR__ . '/middleware.php';

$user_id = require_auth_user_id($pdo);
$token = get_bearer_token();

if ($token) {
    $stmt = $pdo->prepare("DELETE FROM api_tokens WHERE token = ?");
    $stmt->execute([$token]);
}

json_response(['message' => 'Logged out'], 200);
