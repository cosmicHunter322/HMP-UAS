<?php
require_once("koneksi.php");

$search = isset($_GET['search']) ? trim($_GET['search']) : '';

if ($search !== '') {
    $like = '%' . $search . '%';
    $stmt = $conn->prepare("SELECT id, name, buy_price, sell_price, stock, category, image_url FROM simobile_products WHERE name LIKE ? OR category LIKE ? ORDER BY id DESC");
    $stmt->bind_param("ss", $like, $like);
    $stmt->execute();
    $result = $stmt->get_result();
} else {
    $sql = "SELECT id, name, buy_price, sell_price, stock, category, image_url FROM simobile_products ORDER BY id DESC";
    $result = $conn->query($sql);
}

if (!$result) {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal mengambil data produk"
    ]);
    $conn->close();
    exit();
}

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = [
        "id" => (int)$row['id'],
        "name" => $row['name'],
        "buyPrice" => (int)$row['buy_price'],
        "sellPrice" => (int)$row['sell_price'],
        "stock" => (int)$row['stock'],
        "category" => $row['category'],
        "imageUrl" => $row['image_url']
    ];
}

echo json_encode($data);

if (isset($stmt)) {
    $stmt->close();
}
$conn->close();
?>
