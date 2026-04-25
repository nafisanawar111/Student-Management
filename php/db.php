<?php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'student_mgmt');

function getConn(): mysqli {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS);
    if ($conn->connect_error) {
        http_response_code(503);
        die(json_encode(['error' => 'DB connection failed: ' . $conn->connect_error]));
    }

    $conn->query("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $conn->select_db(DB_NAME);

    $conn->query("
        CREATE TABLE IF NOT EXISTS students (
            id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            name        VARCHAR(100) NOT NULL,
            email       VARCHAR(150) NOT NULL UNIQUE,
            phone       VARCHAR(30)  DEFAULT '',
            department  VARCHAR(80)  DEFAULT '',
            year        TINYINT      DEFAULT 1,
            enroll_date DATE,
            status      ENUM('active','inactive','graduated') DEFAULT 'active',
            created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");

    $conn->query("
        CREATE TABLE IF NOT EXISTS grades (
            id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            student_id  INT UNSIGNED NOT NULL,
            subject     VARCHAR(120) NOT NULL,
            grade       VARCHAR(5)   NOT NULL,
            credits     TINYINT      DEFAULT 3,
            semester    VARCHAR(40)  DEFAULT '',
            FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");

    return $conn;
}
