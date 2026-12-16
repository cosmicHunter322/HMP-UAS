<?php
require_once("koneksi.php");

$id = isset($_POST["id"]) ? (int)$_POST["id"] : 0;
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

if ($id <= 0 || $name === "" || $buyPrice <= 0 || $sellPrice <= 0 || $stock < 0) {
    echo json_encode([
        "result" => "error",
        "message" => "Data produk belum lengkap atau tidak valid."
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

// affected_rows bernilai 0 jika data tidak berubah, jadi keberadaan produk dicek lebih dulu.
$stmtCek = $conn->prepare("SELECT id FROM simobile_products WHERE id = ?");
$stmtCek->bind_param("i", $id);
$stmtCek->execute();
$produkAda = $stmtCek->get_result()->num_rows > 0;
$stmtCek->close();

if (!$produkAda) {
    echo json_encode([
        "result" => "error",
        "message" => "Produk tidak ditemukan"
    ]);
    $conn->close();
    exit();
}

$stmt = $conn->prepare(
    "UPDATE simobile_products SET name = ?, buy_price = ?, sell_price = ?, stock = ?, category = ?, image_url = ? WHERE id = ?"
);
$stmt->bind_param("siiissi", $name, $buyPrice, $sellPrice, $stock, $category, $imageUrl, $id);

if ($stmt->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Data produk berhasil diperbarui"
    ]);
} else {
    echo json_encode([
        "result" => "error",
        "message" => "Gagal memperbarui produk: " . $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>
