<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/middleware.php';

$user_id = require_auth_user_id();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare("SELECT * FROM mood_logs WHERE user_id = ? ORDER BY date DESC, id DESC");
    $stmt->execute([$user_id]);
    json_response($stmt->fetchAll(PDO::FETCH_ASSOC));
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_input();

    $date = $data['date'] ?? null;
    $mood = $data['mood'] ?? null;
    $notes = $data['notes'] ?? '';

    if (!$date || !$mood) {
        json_response(['message' => 'Missing fields'], 400);
    }

    $stmt = $pdo->prepare("INSERT INTO mood_logs (user_id, date, mood, notes) VALUES (?, ?, ?, ?)");
    $stmt->execute([$user_id, $date, $mood, $notes]);

    json_response(['message' => 'Mood log added successfully']);
}

json_response(['message' => 'Method not allowed'], 405);
