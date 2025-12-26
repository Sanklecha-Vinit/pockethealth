<?php
// api/middleware.php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/jwt.php';

function get_bearer_token() {
    $headers = getallheaders();
    if (!isset($headers['Authorization'])) {
        return null;
    }

    if (preg_match('/Bearer\s(\S+)/', $headers['Authorization'], $matches)) {
        return $matches[1];
    }

    return null;
}

function require_auth_user_id() {
    $token = get_bearer_token();
    if (!$token) {
        json_response(['message' => 'Missing token'], 401);
    }

    $payload = jwt_decode($token);
    if (!$payload) {
        json_response(['message' => 'Invalid or expired token'], 401);
    }

    return (int)$payload['user_id'];
}
