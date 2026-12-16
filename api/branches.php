<?php
require_once("koneksi.php");

$sql = "SELECT id, name, address, open_hours, phone, latitude, longitude FROM simobile_branches ORDER BY id ASC";
$result = $conn->query($sql);

if (!$result) {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal mengambil data cabang"
    ]);
    $conn->close();
    exit();
}

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = [
        "id" => (int)$row['id'],
        "name" => $row['name'],
        "address" => $row['address'],
        "open_hours" => $row['open_hours'],
        "phone" => $row['phone'],
        "latitude" => (float)$row['latitude'],
        "longitude" => (float)$row['longitude']
    ];
}

echo json_encode($data);
$conn->close();
?>
