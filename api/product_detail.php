<?php
require_once("koneksi.php");

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if ($id <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID produk tidak valid"
    ]);
    $conn->close();
    exit();
}

$stmt = $conn->prepare("SELECT id, name, buy_price, sell_price, stock, category, image_url FROM simobile_products WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    echo json_encode([
        "id" => (int)$row['id'],
        "name" => $row['name'],
        "buyPrice" => (int)$row['buy_price'],
        "sellPrice" => (int)$row['sell_price'],
        "stock" => (int)$row['stock'],
        "category" => $row['category'],
        "imageUrl" => $row['image_url']
    ]);
} else {
    http_response_code(404);
    echo json_encode([
        "result" => "error",
        "message" => "Produk tidak ditemukan"
    ]);
}

$stmt->close();
$conn->close();
?>
