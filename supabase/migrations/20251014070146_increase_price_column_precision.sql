/*
  # Increase Price Column Precision
  
  1. Changes
    - Increase precision of price columns in products table
    - Change from numeric(10,2) to numeric(12,2)
    - This allows prices up to 9,999,999,999.99 (9.9 billion)
    - Supports luxury watches with high prices
  
  2. Affected Columns
    - base_price: Main product price
    - sale_price: Discounted price
    - cost_price: Cost of the product
*/

-- Increase precision for base_price column
ALTER TABLE products 
  ALTER COLUMN base_price TYPE numeric(12, 2);

-- Increase precision for sale_price column
ALTER TABLE products 
  ALTER COLUMN sale_price TYPE numeric(12, 2);

-- Increase precision for cost_price column
ALTER TABLE products 
  ALTER COLUMN cost_price TYPE numeric(12, 2);