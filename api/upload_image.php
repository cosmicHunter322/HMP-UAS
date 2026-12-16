<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

function sendResponse($result, $data = array(), $status = 200)
{
    http_response_code($status);
    echo json_encode(array_merge(
        array("result" => $result),
        $data
    ));
    exit();
}

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] != 'POST') {
    sendResponse("fail", array("error" => "Method harus POST"), 405);
}

if (!isset($_POST['base64']) || !isset($_POST['name'])) {
    sendResponse("fail", array(
        "error" => "Data gambar atau nama tidak ditemukan",
        "detail" => "Parameter base64 dan name wajib dikirim."
    ), 400);
}

$base64Image = $_POST['base64'];
$name = preg_replace('/[^a-zA-Z0-9_-]/', '_', $_POST['name']);
if ($name === '') {
    $name = 'produk';
}

if (empty($base64Image)) {
    sendResponse("fail", array("error" => "Data gambar kosong"), 400);
}

if (preg_match('/^data:image\/[a-zA-Z0-9.+-]+;base64,/', $base64Image)) {
    $parts = explode(',', $base64Image, 2);
    $base64Image = $parts[1];
}

$imageData = base64_decode($base64Image, true);
if ($imageData === false) {
    sendResponse("fail", array("error" => "Format Base64 tidak valid"), 400);
}

$imageInfo = @getimagesizefromstring($imageData);
if ($imageInfo === false) {
    sendResponse("fail", array("error" => "File yang dikirim bukan gambar yang valid"), 400);
}

$mimeType = $imageInfo['mime'];
$extensions = array(
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp'
);

if (!isset($extensions[$mimeType])) {
    sendResponse("fail", array(
        "error" => "Format gambar tidak didukung",
        "detail" => "Format yang diperbolehkan: JPG, PNG, WEBP."
    ), 400);
}

$extension = $extensions[$mimeType];
$savePath = __DIR__ . '/images/';

if (!is_dir($savePath)) {
    if (!mkdir($savePath, 0755, true)) {
        sendResponse("fail", array(
            "error" => "Gagal membuat folder images",
            "detail" => "Periksa izin penulisan folder server."
        ), 500);
    }
}

if (!is_writable($savePath)) {
    sendResponse("fail", array(
        "error" => "Folder images tidak memiliki izin tulis",
        "detail" => $savePath
    ), 500);
}

$filename = $name . '_' . uniqid() . '.' . $extension;
$fullPath = $savePath . $filename;

$result = file_put_contents($fullPath, $imageData, LOCK_EX);
if ($result === false) {
    $lastError = error_get_last();
    sendResponse("fail", array(
        "error" => "Gagal menyimpan gambar",
        "detail" => isset($lastError['message']) ? $lastError['message'] : "Penyebab tidak diketahui"
    ), 500);
}

sendResponse("success", array(
    "message" => "Gambar berhasil di-upload",
    "filename" => $filename,
    "image_url" => "images/" . $filename
));
?>
