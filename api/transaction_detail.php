<?php
require_once("koneksi.php");

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if ($id <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID transaksi tidak valid"
    ]);
    $conn->close();
    exit();
}

$stmt = $conn->prepare(
    "SELECT id, trx_code, trx_date, customer_name, customer_phone, branch_name, payment_method, total
     FROM simobile_transactions
     WHERE id = ?"
);
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if (!($row = $result->fetch_assoc())) {
    http_response_code(404);
    echo json_encode([
        "result" => "error",
        "message" => "Transaksi tidak ditemukan"
    ]);
    $stmt->close();
    $conn->close();
    exit();
}

$stmtItems = $conn->prepare(
    "SELECT product_id, product_name, category, price, quantity, subtotal, image_url
     FROM simobile_transaction_items
     WHERE transaction_id = ?"
);
$stmtItems->bind_param("i", $id);
$stmtItems->execute();
$resItems = $stmtItems->get_result();

$items = [];
while ($item = $resItems->fetch_assoc()) {
    $items[] = [
        "productId" => (int)$item['product_id'],
        "productName" => $item['product_name'],
        "category" => $item['category'],
        "price" => (int)$item['price'],
        "quantity" => (int)$item['quantity'],
        "subtotal" => (int)$item['subtotal'],
        "imageUrl" => $item['image_url']
    ];
}

$data = [
    "id" => (int)$row['id'],
    "transactionCode" => $row['trx_code'],
    "date" => $row['trx_date'],
    "total" => (int)$row['total'],
    "paymentMethod" => $row['payment_method'],
    "customer" => [
        "name" => $row['customer_name'],
        "phone" => $row['customer_phone'],
        "branchName" => $row['branch_name']
    ],
    "items" => $items
];

echo json_encode($data);

$stmtItems->close();
$stmt->close();
$conn->close();
?>