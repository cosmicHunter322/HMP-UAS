<?php
require_once("koneksi.php");

$username = isset($_POST['username']) ? trim($_POST['username']) : '';
$password = isset($_POST['password']) ? trim($_POST['password']) : '';

if ($username === '' || $password === '') {
    echo json_encode([
        "result" => "failed",
        "message" => "Username dan password harus diisi"
    ]);
    $conn->close();
    exit();
}

$stmt = $conn->prepare("SELECT fullname, role, branch_name FROM simobile_users WHERE username = ? AND password = ?");
$stmt->bind_param("ss", $username, $password);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    echo json_encode([
        "result" => "success",
        "fullname" => $row['fullname'],
        "role" => $row['role'],
        "branch_name" => $row['branch_name']
    ]);
} else {
    echo json_encode([
        "result" => "failed",
        "message" => "Username atau password salah"
    ]);
}

$stmt->close();
$conn->close();
?>
