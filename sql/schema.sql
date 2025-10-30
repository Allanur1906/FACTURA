-- Create database if not exists
CREATE DATABASE IF NOT EXISTS expense_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE expense_app;

-- Expenses table mirroring your sheet
CREATE TABLE IF NOT EXISTS expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sent TINYINT(1) DEFAULT 0,
  purchaser VARCHAR(100),
  company VARCHAR(255),
  date_doc DATE,
  date_paid DATE,
  fiscal TINYINT(1) DEFAULT 0,
  bon_nr VARCHAR(50),
  invoice_nr VARCHAR(50),
  cash DECIMAL(10,2) DEFAULT 0.00,
  bank DECIMAL(10,2) DEFAULT 0.00,
  spent DECIMAL(10,2) DEFAULT 0.00,
  link VARCHAR(255),
  cash_balance DECIMAL(12,2) DEFAULT 0.00,
  bank_balance DECIMAL(12,2) DEFAULT 0.00,
  method ENUM('Cash','Card') DEFAULT 'Cash',
  responsible VARCHAR(100),
  explanation TEXT,
  class VARCHAR(50),
  code VARCHAR(50),
  image_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Balances table
CREATE TABLE IF NOT EXISTS balances (
  id INT PRIMARY KEY DEFAULT 1,
  cash_balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  bank_balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed balances (one row)
INSERT INTO balances (id, cash_balance, bank_balance) 
VALUES (1, 5000.00, 5000.00)
ON DUPLICATE KEY UPDATE cash_balance=cash_balance;



USE expense_app;
SELECT * FROM expenses;