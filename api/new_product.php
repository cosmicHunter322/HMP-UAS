<?php
require_once("koneksi.php");

$name = trim($_POST["name"] ?? "");
$buyPrice = isset($_POST["buyPrice"]) ? (int)$_POST["buyPrice"] : 0;
$sellPrice = isset($_POST["sellPrice"]) ? (int)$_POST["sellPrice"] : 0;
$stock = isset($_POST["stock"]) ? (int)$_POST["stock"] : -1;
$category = trim($_POST["category"] ?? "Lainnya");
$imageUrl = trim($_POST["imageUrl"] ?? "assets/shapes.svg");

if ($category === "") {
    $category = "Lainnya";
}
if ($imageUrl === "") {
    $imageUrl = "assets/shapes.svg";
}

if ($name === "" || $buyPrice <= 0 || $sellPrice <= 0 || $stock < 0) {
    echo json_encode([
        "result" => "error",
        "message" => "Nama produk, harga beli (>0), harga jual (>0), dan stok (>=0) wajib diisi dengan benar."
    ]);
    $conn->close();
    exit();
}

if (strlen($name) > 100 || strlen($imageUrl) > 255) {
    echo json_encode([
        "result" => "error",
        "message" => "Nama produk maksimal 100 karakter dan URL gambar maksimal 255 karakter."
    ]);
    $conn->close();
    exit();
}

$stmt = $conn->prepare(
    "INSERT INTO simobile_products (name, buy_price, sell_price, stock, category, image_url) VALUES (?, ?, ?, ?, ?, ?)"
);
$stmt->bind_param("siiiss", $name, $buyPrice, $sellPrice, $stock, $category, $imageUrl);

if ($stmt->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Produk berhasil ditambahkan",
        "id" => $conn->insert_id
    ]);
} else {
    echo json_encode([
        "result" => "error",
        "message" => "Gagal menyimpan produk: " . $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>
