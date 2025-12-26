<?php
// api/jwt.php

function base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64url_decode($data) {
    return base64_decode(strtr($data, '-_', '+/'));
}

function jwt_encode(array $payload) {
    $header = [
        'alg' => JWT_ALGO,
        'typ' => 'JWT'
    ];

    $payload['iat'] = time();
    $payload['exp'] = time() + JWT_EXPIRY;

    $base64Header  = base64url_encode(json_encode($header));
    $base64Payload = base64url_encode(json_encode($payload));

    $signature = hash_hmac(
        'sha256',
        "$base64Header.$base64Payload",
        JWT_SECRET,
        true
    );

    $base64Signature = base64url_encode($signature);

    return "$base64Header.$base64Payload.$base64Signature";
}

function jwt_decode($jwt) {
    $parts = explode('.', $jwt);
    if (count($parts) !== 3) {
        return null;
    }

    [$headerB64, $payloadB64, $signatureB64] = $parts;

    $signatureCheck = base64url_encode(
        hash_hmac(
            'sha256',
            "$headerB64.$payloadB64",
            JWT_SECRET,
            true
        )
    );

    if (!hash_equals($signatureCheck, $signatureB64)) {
        return null;
    }

    $payload = json_decode(base64url_decode($payloadB64), true);

    if (!$payload || ($payload['exp'] ?? 0) < time()) {
        return null;
    }

    return $payload;
}
