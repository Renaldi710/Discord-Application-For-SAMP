-- Migration: Add UCP verification code and request tables
-- Run this once after updating to the new bot version

-- Add verification_code column to playerucp
ALTER TABLE `playerucp` ADD COLUMN `verification_code` VARCHAR(5) NULL DEFAULT NULL AFTER `extrac`;

-- Create table for reclaim requests
CREATE TABLE IF NOT EXISTS `ucp_reclaims` (
  `id` INT(11) UNSIGNED NOT NULL AUTO_INCREMENT,
  `ucp_name` VARCHAR(22) NOT NULL,
  `discord_id` VARCHAR(20) NOT NULL,
  `reason` VARCHAR(500) NOT NULL,
  `status` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Create table for refund requests
CREATE TABLE IF NOT EXISTS `ucp_refunds` (
  `id` INT(11) UNSIGNED NOT NULL AUTO_INCREMENT,
  `ucp_name` VARCHAR(22) NOT NULL,
  `discord_id` VARCHAR(20) NOT NULL,
  `reason` VARCHAR(500) NOT NULL,
  `status` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
