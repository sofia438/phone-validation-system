
CREATE DATABASE IF NOT EXISTS phonedb;
USE phonedb;


CREATE TABLE IF NOT EXISTS registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone CHAR(6) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_phone (phone),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


INSERT IGNORE INTO registrations (name, email, phone) VALUES
('Ahmet Yilmaz', 'ahmet@example.com', '054153'),
('Ayşe Demir', 'ayse@example.com', '123834'),
('Mehmet Kaya', 'mehmet@example.com', '234945');