<?php
require_once("koneksi.php");

$id = isset($_POST["id"]) ? (int)$_POST["id"] : 0;

if ($id <= 0) {
    echo json_encode([
        "result" => "error",
        "message" => "ID produk tidak valid"
    ]);
    $conn->close();
    exit();
}

$stmt = $conn->prepare("DELETE FROM simobile_products WHERE id = ?");
$stmt->bind_param("i", $id);

$berhasil = $stmt->execute();

if ($berhasil && $stmt->affected_rows === 0) {
    echo json_encode([
        "result" => "error",
        "message" => "Produk tidak ditemukan"
    ]);
} else if ($berhasil) {
    echo json_encode([
        "result" => "success",
        "message" => "Produk berhasil dihapus"
    ]);
} else {
    echo json_encode([
        "result" => "error",
        "message" => "Gagal menghapus produk"
    ]);
}

$stmt->close();
$conn->close();
?>
