-- ==========================================================
-- SANI FASHION — COMPLETE E-COMMERCE DATABASE SCHEMA (MySQL 8+)
-- Production Ready with Foreign Keys, Indexes & Audit Trail
-- ==========================================================

CREATE DATABASE IF NOT EXISTS `sani_fashion` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `sani_fashion`;

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_uuid` VARCHAR(64) NOT NULL UNIQUE,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `phone` VARCHAR(30) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('customer', 'admin', 'staff') DEFAULT 'customer',
  `avatar_url` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. ADMINS TABLE
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `role_title` VARCHAR(80) DEFAULT 'Store Manager',
  `can_verify_payments` TINYINT(1) DEFAULT 1,
  `can_assign_drivers` TINYINT(1) DEFAULT 1,
  `can_manage_products` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `image_url` VARCHAR(255) DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `sort_order` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_uuid` VARCHAR(64) NOT NULL UNIQUE,
  `sku` VARCHAR(50) NOT NULL UNIQUE,
  `category_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(180) NOT NULL,
  `slug` VARCHAR(200) NOT NULL UNIQUE,
  `price_usd` DECIMAL(10,2) NOT NULL,
  `original_price_usd` DECIMAL(10,2) DEFAULT NULL,
  `discount_percent` INT DEFAULT 0,
  `description` TEXT,
  `fabric_info` VARCHAR(255) DEFAULT NULL,
  `fit_info` VARCHAR(255) DEFAULT NULL,
  `care_info` VARCHAR(255) DEFAULT NULL,
  `delivery_info` VARCHAR(255) DEFAULT NULL,
  `rating` DECIMAL(3,2) DEFAULT 5.00,
  `review_count` INT DEFAULT 0,
  `stock_quantity` INT NOT NULL DEFAULT 0,
  `is_new_arrival` TINYINT(1) DEFAULT 0,
  `is_trending` TINYINT(1) DEFAULT 0,
  `is_featured` TINYINT(1) DEFAULT 0,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT,
  INDEX `idx_products_category` (`category_id`),
  INDEX `idx_products_price` (`price_usd`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. PRODUCT IMAGES TABLE
CREATE TABLE IF NOT EXISTS `product_images` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT UNSIGNED NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `is_primary` TINYINT(1) DEFAULT 0,
  `sort_order` INT DEFAULT 0,
  FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. PRODUCT SIZES & VARIANTS
CREATE TABLE IF NOT EXISTS `product_sizes` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT UNSIGNED NOT NULL,
  `size` VARCHAR(20) NOT NULL,
  `stock_quantity` INT NOT NULL DEFAULT 0,
  FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `product_colors` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT UNSIGNED NOT NULL,
  `color_name` VARCHAR(50) NOT NULL,
  `color_hex` VARCHAR(20) NOT NULL,
  `is_available` TINYINT(1) DEFAULT 1,
  FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. ADDRESSES TABLE
CREATE TABLE IF NOT EXISTS `addresses` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `province` VARCHAR(80) NOT NULL,
  `district` VARCHAR(80) NOT NULL,
  `sector` VARCHAR(80) NOT NULL,
  `address_line` VARCHAR(255) NOT NULL,
  `instructions` TEXT DEFAULT NULL,
  `is_default` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. DRIVERS TABLE
CREATE TABLE IF NOT EXISTS `drivers` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `driver_code` VARCHAR(30) NOT NULL UNIQUE,
  `full_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(30) NOT NULL UNIQUE,
  `email` VARCHAR(150) DEFAULT NULL,
  `vehicle_type` VARCHAR(80) NOT NULL,
  `vehicle_plate` VARCHAR(30) NOT NULL,
  `status` ENUM('Active', 'On Delivery', 'Off Duty') DEFAULT 'Active',
  `rating` DECIMAL(3,2) DEFAULT 5.00,
  `total_deliveries` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_drivers_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. ORDERS TABLE
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_number` VARCHAR(50) NOT NULL UNIQUE, -- e.g. SANI-2026-000123
  `user_id` INT UNSIGNED DEFAULT NULL,
  `customer_name` VARCHAR(120) NOT NULL,
  `customer_email` VARCHAR(150) NOT NULL,
  `customer_phone` VARCHAR(30) NOT NULL,
  `province` VARCHAR(80) NOT NULL,
  `district` VARCHAR(80) NOT NULL,
  `sector` VARCHAR(80) NOT NULL,
  `delivery_address` VARCHAR(255) NOT NULL,
  `delivery_instructions` TEXT DEFAULT NULL,
  `subtotal_usd` DECIMAL(10,2) NOT NULL,
  `shipping_fee_usd` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `tax_usd` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `discount_usd` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total_usd` DECIMAL(10,2) NOT NULL,
  `order_status` ENUM(
    'Pending Payment',
    'Payment Verified',
    'Processing',
    'Ready for Delivery',
    'Assigned to Driver',
    'Out for Delivery',
    'Delivered',
    'Completed',
    'Cancelled'
  ) NOT NULL DEFAULT 'Pending Payment',
  `payment_status` ENUM(
    'Unpaid',
    'Payment Verification Required',
    'Paid',
    'Payment Failed',
    'Refunded'
  ) NOT NULL DEFAULT 'Unpaid',
  `payment_channel` ENUM(
    'MTN Mobile Money',
    'Airtel Money',
    'Cash',
    'Bank Transfer',
    'Other'
  ) DEFAULT NULL,
  `payment_ref` VARCHAR(100) DEFAULT NULL,
  `payment_verified_at` DATETIME DEFAULT NULL,
  `payment_verified_by` INT UNSIGNED DEFAULT NULL,
  `driver_id` INT UNSIGNED DEFAULT NULL,
  `delivery_assigned_at` DATETIME DEFAULT NULL,
  `delivered_at` DATETIME DEFAULT NULL,
  `completed_at` DATETIME DEFAULT NULL,
  `admin_notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  FOREIGN KEY (`driver_id`) REFERENCES `drivers` (`id`) ON DELETE SET NULL,
  FOREIGN KEY (`payment_verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  INDEX `idx_orders_status` (`order_status`),
  INDEX `idx_orders_payment` (`payment_status`),
  INDEX `idx_orders_number` (`order_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED DEFAULT NULL,
  `product_name` VARCHAR(180) NOT NULL,
  `product_image` VARCHAR(255) NOT NULL,
  `selected_size` VARCHAR(20) NOT NULL,
  `selected_color` VARCHAR(50) NOT NULL,
  `unit_price_usd` DECIMAL(10,2) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `line_total_usd` DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 11. DELIVERIES TABLE
CREATE TABLE IF NOT EXISTS `deliveries` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT UNSIGNED NOT NULL,
  `driver_id` INT UNSIGNED NOT NULL,
  `delivery_status` ENUM('Assigned', 'Picked Up', 'Out for Delivery', 'Delivered', 'Completed') DEFAULT 'Assigned',
  `assigned_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `picked_up_at` DATETIME DEFAULT NULL,
  `delivered_at` DATETIME DEFAULT NULL,
  `completed_at` DATETIME DEFAULT NULL,
  `driver_notes` TEXT DEFAULT NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`driver_id`) REFERENCES `drivers` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 12. ORDER STATUS HISTORY (AUDIT TRAIL)
CREATE TABLE IF NOT EXISTS `order_status_history` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT UNSIGNED NOT NULL,
  `status` VARCHAR(60) NOT NULL,
  `note` TEXT DEFAULT NULL,
  `actor_name` VARCHAR(100) DEFAULT 'System',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 13. WISHLISTS & CARTS
CREATE TABLE IF NOT EXISTS `wishlists` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `user_product_wish` (`user_id`, `product_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ==========================================================
-- SEED DATA
-- ==========================================================
INSERT INTO `categories` (`name`, `slug`, `sort_order`) VALUES
('Dresses', 'dresses', 1),
('Clothing', 'clothing', 2),
('Shoes', 'shoes', 3),
('Accessories', 'accessories', 4),
('New In', 'new-in', 5),
('Sale', 'sale', 6);
