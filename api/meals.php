<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/middleware.php';

$user_id = require_auth_user_id();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare("SELECT * FROM meals WHERE user_id = ? ORDER BY date DESC, id DESC");
    $stmt->execute([$user_id]);
    json_response($stmt->fetchAll(PDO::FETCH_ASSOC));
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_input();

    $date = $data['date'] ?? null;
    $mealType = $data['mealType'] ?? null;
    $calories = $data['calories'] ?? null;

    if (!$date || !$mealType || !$calories) {
        json_response(['message' => 'Missing fields'], 400);
    }

    $stmt = $pdo->prepare("INSERT INTO meals (user_id, date, mealType, calories) VALUES (?, ?, ?, ?)");
    $stmt->execute([$user_id, $date, $mealType, $calories]);

    json_response(['message' => 'Meal added successfully']);
}

json_response(['message' => 'Method not allowed'], 405);
