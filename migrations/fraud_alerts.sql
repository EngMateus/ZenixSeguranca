-- Migration: Add fraud_alerts table and cameraValidatedQty column

-- 1. Add cameraValidatedQty column to purchases table (if not exists)
ALTER TABLE purchases ADD COLUMN cameraValidatedQty INT NULL;

-- 2. Create fraud_alerts table (if not exists)
CREATE TABLE IF NOT EXISTS fraud_alerts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  client_id INT NOT NULL,
  client_name VARCHAR(255),
  product_name VARCHAR(50) NOT NULL,
  purchased_qty INT NOT NULL,
  camera_qty INT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);