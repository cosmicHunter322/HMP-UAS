<?php
require_once("koneksi.php");

$sql = "SELECT id, trx_code, trx_date, customer_name, customer_phone, branch_name, payment_method, total
        FROM simobile_transactions
        ORDER BY trx_date DESC, id DESC";
$result = $conn->query($sql);

if (!$result) {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal mengambil data transaksi"
    ]);
    $conn->close();
    exit();
}

$transactions = [];
$stmtItems = $conn->prepare(
    "SELECT product_id, product_name, category, price, quantity, subtotal, image_url
     FROM simobile_transaction_items
     WHERE transaction_id = ?"
);

while ($row = $result->fetch_assoc()) {
    $trxId = (int)$row['id'];
    $stmtItems->bind_param("i", $trxId);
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

    $transactions[] = [
        "id" => $trxId,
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
}

echo json_encode($transactions);

$stmtItems->close();
$conn->close();
?>
