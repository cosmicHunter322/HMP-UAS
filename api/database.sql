CREATE DATABASE IF NOT EXISTS `simobile_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `simobile_db`;


CREATE TABLE IF NOT EXISTS `simobile_users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL UNIQUE,
  `password` varchar(100) NOT NULL,
  `fullname` varchar(100) NOT NULL,
  `role` varchar(50) NOT NULL DEFAULT 'Kasir',
  `branch_name` varchar(100) NOT NULL DEFAULT 'Toko Makmur Jaya - Pusat (Kalirungkut)',
  PRIMARY KEY (`id`)
);

INSERT IGNORE INTO `simobile_users` (`username`, `password`, `fullname`, `role`, `branch_name`) VALUES
('marni', '123456', 'Bu Marni (Pemilik)', 'Owner', 'Toko Makmur Jaya - Pusat (Kalirungkut)'),
('kasir1', '123456', 'Budi Santoso', 'Kasir', 'Toko Makmur Jaya - Cabang 1 (Ngagel)'),
('admin', '123456', 'Admin SIMOBILE', 'Admin', 'Toko Makmur Jaya - Pusat (Kalirungkut)');

CREATE TABLE IF NOT EXISTS `simobile_branches` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `address` varchar(255) NOT NULL,
  `open_hours` varchar(100) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `latitude` double NOT NULL,
  `longitude` double NOT NULL,
  PRIMARY KEY (`id`)
);

INSERT IGNORE INTO `simobile_branches` (`id`, `name`, `address`, `open_hours`, `phone`, `latitude`, `longitude`) VALUES
(1, 'Toko Makmur Jaya - Pusat (Kalirungkut)', 'Jl. Raya Kalirungkut No. 45, Surabaya', '07.00 - 21.00 WIB', '0812-3456-7890', -7.3204, 112.7681),
(2, 'Toko Makmur Jaya - Cabang 1 (Ngagel)', 'Jl. Ngagel Jaya Selatan No. 88, Surabaya', '08.00 - 22.00 WIB', '0812-5555-1122', -7.2908, 112.7562),
(3, 'Toko Makmur Jaya - Cabang 2 (Darmo)', 'Jl. Raya Darmo No. 112, Surabaya', '07.30 - 21.30 WIB', '0812-7777-3344', -7.2819, 112.7389);


CREATE TABLE IF NOT EXISTS `simobile_products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `buy_price` int NOT NULL,
  `sell_price` int NOT NULL,
  `stock` int NOT NULL,
  `category` varchar(50) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);

INSERT IGNORE INTO `simobile_products` (`id`, `name`, `buy_price`, `sell_price`, `stock`, `category`, `image_url`) VALUES
(1, 'Beras Mentik 5kg', 50000, 60000, 20, 'Sembako', 'assets/produk/beras.jpg'),
(2, 'Gula Pasir 1kg', 12000, 15000, 50, 'Sembako', 'assets/produk/gula.jpg'),
(3, 'Minyak Goreng 2L', 28000, 32000, 15, 'Sembako', 'assets/produk/minyak.jpg'),
(4, 'Telur Ayam 1kg', 22000, 26000, 0, 'Sembako', 'assets/produk/telur.jpg'),
(5, 'Kopi Kapal Api', 10000, 12500, 40, 'Minuman', 'assets/produk/kopi.jpg'),
(6, 'Teh Celup Sariwangi', 5000, 7000, 35, 'Minuman', 'assets/produk/teh.jpg'),
(7, 'Sabun Mandi Lifebuoy', 3000, 4500, 60, 'Kebersihan', 'assets/produk/sabun.jpg'),
(8, 'Shampo Clear 170ml', 18000, 22000, 25, 'Kebersihan', 'assets/produk/shampo.jpg'),
(9, 'Pasta Gigi Pepsodent', 8000, 10000, 30, 'Kebersihan', 'assets/produk/odol.jpg'),
(10, 'Indomie Goreng', 2500, 3500, 100, 'Makanan', 'assets/produk/indomie.jpg');


CREATE TABLE IF NOT EXISTS `simobile_transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `trx_code` varchar(40) NOT NULL UNIQUE,
  `trx_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `customer_name` varchar(100) NOT NULL,
  `customer_phone` varchar(30) NOT NULL,
  `branch_name` varchar(100) NOT NULL,
  `payment_method` varchar(30) NOT NULL DEFAULT 'Tunai',
  `total` int NOT NULL,
  PRIMARY KEY (`id`)
);

CREATE TABLE IF NOT EXISTS `simobile_transaction_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `transaction_id` int NOT NULL,
  `product_id` int NOT NULL,
  `product_name` varchar(100) NOT NULL,
  `category` varchar(50) NOT NULL,
  `price` int NOT NULL,
  `quantity` int NOT NULL,
  `subtotal` int NOT NULL,
  `image_url` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_simobile_trx` FOREIGN KEY (`transaction_id`) REFERENCES `simobile_transactions` (`id`) ON DELETE CASCADE
);

INSERT IGNORE INTO `simobile_transactions` (`id`, `trx_code`, `trx_date`, `customer_name`, `customer_phone`, `branch_name`, `payment_method`, `total`) VALUES
(1, 'TRX-20261128-001', NOW(), 'Ibu Siti Aminah', '081332211445', 'Toko Makmur Jaya - Pusat (Kalirungkut)', 'Tunai', 92000),
(2, 'TRX-20261128-002', NOW(), 'Pak Hendra Kurir', '085612349876', 'Toko Makmur Jaya - Cabang 1 (Ngagel)', 'QRIS', 52500),
(3, 'TRX-20261128-003', NOW(), 'Pelanggan Umum', '-', 'Toko Makmur Jaya - Cabang 2 (Darmo)', 'Transfer', 43500);

INSERT IGNORE INTO `simobile_transaction_items` (`id`, `transaction_id`, `product_id`, `product_name`, `category`, `price`, `quantity`, `subtotal`, `image_url`) VALUES
(1, 1, 1, 'Beras Mentik 5kg', 'Sembako', 60000, 1, 60000, 'assets/produk/beras.jpg'),
(2, 1, 3, 'Minyak Goreng 2L', 'Sembako', 32000, 1, 32000, 'assets/produk/minyak.jpg'),
(3, 2, 2, 'Gula Pasir 1kg', 'Sembako', 15000, 2, 30000, 'assets/produk/gula.jpg'),
(4, 2, 5, 'Kopi Kapal Api', 'Minuman', 12500, 1, 12500, 'assets/produk/kopi.jpg'),
(5, 2, 9, 'Pasta Gigi Pepsodent', 'Kebersihan', 10000, 1, 10000, 'assets/produk/odol.jpg'),
(6, 3, 8, 'Shampo Clear 170ml', 'Kebersihan', 22000, 1, 22000, 'assets/produk/shampo.jpg'),
(7, 3, 6, 'Teh Celup Sariwangi', 'Minuman', 7000, 2, 14000, 'assets/produk/teh.jpg'),
(8, 3, 10, 'Indomie Goreng', 'Makanan', 3500, 2, 7000, 'assets/produk/indomie.jpg');