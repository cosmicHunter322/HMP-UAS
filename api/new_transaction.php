<?php
require_once("koneksi.php");

$customerName = trim($_POST["customerName"] ?? "Pelanggan Umum");
$customerPhone = trim($_POST["customerPhone"] ?? "-");
$branchName = trim($_POST["branchName"] ?? "Toko Makmur Jaya - Pusat (Kalirungkut)");
$paymentMethod = trim($_POST["paymentMethod"] ?? "Tunai");
$totalAplikasi = isset($_POST["total"]) ? (int)$_POST["total"] : 0;
$itemsJson = $_POST["items"] ?? "[]";

if ($customerName === "") {
    $customerName = "Pelanggan Umum";
}
if ($customerPhone === "") {
    $customerPhone = "-";
}

$items = json_decode($itemsJson, true);
if (!is_array($items) || count($items) === 0) {
    echo json_encode([
        "result" => "error",
        "message" => "Daftar item transaksi tidak boleh kosong."
    ]);
    $conn->close();
    exit();
}

$trxCode = "TRX-" . date("Ymd-His") . "-" . rand(10, 99);

$conn->begin_transaction();

try {
    $total = 0;
    $detailItems = [];
    $stmtProduk = $conn->prepare("SELECT name, category, sell_price, image_url FROM simobile_products WHERE id = ?");
    $stmtStock = $conn->prepare("UPDATE simobile_products SET stock = stock - ? WHERE id = ? AND stock >= ?");
    foreach ($items as $item) {
        $prodId = (int)($item['productId'] ?? 0);
        $qty = (int)($item['quantity'] ?? 0);
        $prodName = $item['productName'] ?? 'Produk';
        if ($prodId <= 0 || $qty <= 0) {
            throw new Exception("Data item transaksi tidak valid.");
        }
        $stmtStock->bind_param("iii", $qty, $prodId, $qty);
        $stmtStock->execute();
        if ($stmtStock->affected_rows <= 0) {
            throw new Exception("Stok produk '" . $prodName . "' tidak mencukupi.");
        }

        // Harga diambil dari database, bukan dari data yang dikirim aplikasi.
        $stmtProduk->bind_param("i", $prodId);
        $stmtProduk->execute();
        $produk = $stmtProduk->get_result()->fetch_assoc();
        $subtotal = (int)$produk['sell_price'] * $qty;
        $total += $subtotal;
        $detailItems[] = [
            "productId" => $prodId,
            "productName" => $produk['name'],
            "category" => $produk['category'],
            "price" => (int)$produk['sell_price'],
            "quantity" => $qty,
            "subtotal" => $subtotal,
            "imageUrl" => $produk['image_url']
        ];
    }
    $stmtStock->close();
    $stmtProduk->close();

    if ($total !== $totalAplikasi) {
        throw new Exception("Harga produk sudah berubah. Periksa kembali total belanja lalu ulangi transaksi.");
    }

    $stmtTrx = $conn->prepare(
        "INSERT INTO simobile_transactions (trx_code, trx_date, customer_name, customer_phone, branch_name, payment_method, total)
         VALUES (?, NOW(), ?, ?, ?, ?, ?)"
    );
    $stmtTrx->bind_param("sssssi", $trxCode, $customerName, $customerPhone, $branchName, $paymentMethod, $total);
    if (!$stmtTrx->execute()) {
        throw new Exception("Gagal menyimpan header transaksi.");
    }
    $transactionId = $conn->insert_id;
    $stmtTrx->close();

    $stmtItem = $conn->prepare(
        "INSERT INTO simobile_transaction_items (transaction_id, product_id, product_name, category, price, quantity, subtotal, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    foreach ($detailItems as $item) {
        $prodId = $item['productId'];
        $prodName = $item['productName'];
        $category = $item['category'];
        $price = $item['price'];
        $qty = $item['quantity'];
        $subtotal = $item['subtotal'];
        $imgUrl = $item['imageUrl'];
        $stmtItem->bind_param("iissiiis", $transactionId, $prodId, $prodName, $category, $price, $qty, $subtotal, $imgUrl);
        if (!$stmtItem->execute()) {
            throw new Exception("Gagal menyimpan detail item transaksi.");
        }
    }
    $stmtItem->close();

    $conn->commit();
    echo json_encode([
        "result" => "success",
        "message" => "Transaksi berhasil disimpan",
        "id" => $transactionId,
        "transactionCode" => $trxCode
    ]);
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode([
        "result" => "error",
        "message" => $e->getMessage()
    ]);
}

$conn->close();
?>
