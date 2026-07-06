USE stock_mgt;

-- 1. SEED USERS (Password represents 'password' hash standard placeholder)
INSERT INTO users (name, email, password) VALUES
('Admin User', 'admin@example.com', '$2b$10$hCBUpv3KEi.HFsLhoXqtiOimFqpf.3XMCz96s8ZaHJcb/mpJokT9O'),
('Wai Linn Naing', 'wailinnaing@example.com', '$2b$10$hCBUpv3KEi.HFsLhoXqtiOimFqpf.3XMCz96s8ZaHJcb/mpJokT9O'),
('Kyaw Zaw', 'kyawzaw@example.com', '$2b$10$hCBUpv3KEi.HFsLhoXqtiOimFqpf.3XMCz96s8ZaHJcb/mpJokT9O'),
('Hein Aung San', 'heinaungsan@example.com', '$2b$10$hCBUpv3KEi.HFsLhoXqtiOimFqpf.3XMCz96s8ZaHJcb/mpJokT9O'),
('Banyar Tun', 'banyartun@example.com', '$2b$10$hCBUpv3KEi.HFsLhoXqtiOimFqpf.3XMCz96s8ZaHJcb/mpJokT9O'),
('Ei Chaw Phyu', 'eichawphyu@example.com', '$2b$10$hCBUpv3KEi.HFsLhoXqtiOimFqpf.3XMCz96s8ZaHJcb/mpJokT9O'),
('Su Su San', 'sususan@example.com', '$2b$10$hCBUpv3KEi.HFsLhoXqtiOimFqpf.3XMCz96s8ZaHJcb/mpJokT9O');

-- if we want the password you want you can replace the password by running this cmd in your termianl that must be in your project root folder
-- node -e ".log(require('./node_modules/bcryptjs').hashSync('password', 10))"

-- 2. SEED CATEGORIES (Parent and Sub-categories for dashboard stock table)
INSERT INTO category (name, minimum_threshold, remark, parent_id) VALUES
('Office Supplies', 10, 'General office consumables', NULL),
('Stationery', 5, 'Writing and paper products', 1),
('Furniture', 15, 'Office furniture items', NULL),
('Chairs', 10, 'Seating furniture', 3),
('Tables', 5, 'Office tables and desks', 3),
('Technology', 20, 'Electronic and IT equipment', NULL),
('Laptops', 5, 'Portable computers', 6),
('Monitors', 10, 'Display screens', 6),
('Cleaning Supplies', 30, 'Housekeeping and cleaning items', NULL),
('Detergents', 20, 'Cleaning chemicals', 9),
('Tools', 15, 'Maintenance and repair tools', NULL);
 
-- 3. SEED MONTHS (Current and previous months for dashboard navigation)
INSERT INTO month (month, year) VALUES
(1, 2025),
(2, 2025),
(3, 2025),
(4, 2025),
(5, 2025),
(6, 2025),
(7, 2025),
(8, 2025),
(9, 2025),
(10, 2025),
(11, 2025),
(12, 2025),
(1, 2026),
(2, 2026),
(3, 2026),
(4, 2026),
(5, 2026),
(6, 2026),
(7, 2026);
 
-- 4. SEED MONTHLY STOCK DATA (Opening and Closing quantities)
INSERT INTO monthly_stock_data (month_id, category_id, opening_qty, closing_qty, created_by) VALUES
-- Jan 2026 (month_id=13)
(13, 2, 50, 35, 1),
(13, 4, 20, 15, 1),
(13, 5, 10, 8, 1),
(13, 7, 8, 5, 1),
(13, 8, 12, 10, 1),
(13, 10, 25, 20, 1),
-- Feb 2026 (month_id=14)
(14, 2, 35, 40, 1),
(14, 4, 15, 18, 1),
(14, 5, 8, 10, 1),
(14, 7, 5, 7, 1),
(14, 8, 10, 12, 1),
(14, 10, 20, 25, 1),
-- Mar 2026 (month_id=15)
(15, 2, 40, 30, 1),
(15, 4, 18, 14, 1),
(15, 5, 10, 8, 1),
(15, 7, 7, 4, 1),
(15, 8, 12, 8, 1),
(15, 10, 25, 18, 1),
-- Apr 2026 (month_id=16)
(16, 2, 30, 25, 1),
(16, 4, 14, 12, 1),
(16, 5, 8, 6, 1),
(16, 7, 4, 6, 1),
(16, 8, 8, 10, 1),
(16, 10, 18, 22, 1),
-- May 2026 (month_id=17)
(17, 2, 25, 28, 1),
(17, 4, 12, 15, 1),
(17, 5, 6, 8, 1),
(17, 7, 6, 4, 1),
(17, 8, 10, 7, 1),
(17, 10, 22, 18, 1),
-- June 2026 (month_id=18)
(18, 2, 28, 20, 1),  
(18, 4, 15, 10, 1),  
(18, 5, 8, 12, 1),   
(18, 7, 4, 5, 1),   
(18, 8, 7, 11, 1),   
(18, 10, 0, 14, 1),
-- July 2026 (month_id=19)
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> develop
(19, 2,  0, 0, 1),   
(19, 4,  0, 0, 1),   
(19, 5,  0, 0, 1),   
(19, 7,  5, 8, 1),   
(19, 8,  11, 14, 1), 
<<<<<<< HEAD
(19, 10, 14, 12, 1);
=======
(37,19, 2, 0,  0,  1),  -- Laptops: Delete Target
(38,19, 4, 0,  0,  1),  -- Monitors: Delete Target
(39,19, 3, 64, 78, 1),  -- Test Devices: Open 64 + Bought 15 - Used 1 = 78
(40,19, 6, 52, 65, 1),  -- Keyboards: Open 52 + Bought 15 - Used 2 = 65
(41,19, 7, 156, 182, 1),-- Cables: Open 156 + Bought 30 - Used 4 = 182
(42,19, 9, 228, 226, 1);-- Coffee: Open 228 + Bought 0 - Used 2 = 226
>>>>>>> develop
=======
(19, 10, 14, 12, 1), 
(19, 11, 15, 20, 1); 
>>>>>>> develop
 
-- 5. SEED WEEKLY STOCK CHECKS (Used quantities per week)
INSERT INTO weekly_stock_check (month_id, category_id, used_qty_1st_week, used_qty_2nd_week, used_qty_3rd_week, used_qty_4th_week, used_qty_5th_week, checked_week_1, checked_week_2, checked_week_3, checked_week_4, checked_week_5, created_by) VALUES
-- Jan 2026 - already past
(13, 2, 5, 3, 4, 2, 1, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(13, 4, 2, 1, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> develop
(13, 5, 1, 0, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(13, 7, 1, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(13, 8, 1, 1, 0, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(13, 10, 2, 1, 2, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
<<<<<<< HEAD
-- Feb 2026
(14, 2, 4, 2, 3, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(14, 4, 1, 1, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(14, 5, 1, 0, 0, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(14, 7, 1, 0, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(14, 8, 0, 1, 0, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(14, 10, 1, 2, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
-- Mar 2026
(15, 2, 3, 4, 2, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(15, 4, 2, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(15, 5, 1, 1, 0, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(15, 7, 1, 1, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(15, 8, 2, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(15, 10, 3, 2, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
-- Apr 2026
(16, 2, 2, 3, 1, 2, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(16, 4, 1, 0, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(16, 5, 1, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(16, 7, 0, 1, 0, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(16, 8, 1, 1, 0, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(16, 10, 2, 1, 2, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
-- May 2026
(17, 2, 1, 2, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(17, 4, 1, 1, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(17, 5, 0, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(17, 7, 1, 0, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(17, 8, 1, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(17, 10, 2, 1, 1, 2, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
-- June 2026
(18, 2,  3, 2, 4, 2, 1, TRUE, TRUE, TRUE, TRUE, TRUE, 1),
(18, 4,  2, 1, 1, 3, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(18, 5,  0, 1, 0, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(18, 7,  1, 0, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(18, 8,  0, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(18, 10, 2, 3, 1, 2, 1, TRUE, TRUE, TRUE, TRUE, TRUE, 1),
-- July 2026
(19, 2,  0, 0, 0, 0, 0, TRUE, FALSE, FALSE, FALSE, FALSE, 1),
(19, 4,  0, 0, 0, 0, 0, TRUE, FALSE, FALSE, FALSE, FALSE, 1),
(19, 5,  0, 0, 0, 0, 0, TRUE, FALSE, FALSE, FALSE, FALSE, 1),
(19, 7,  1, 0, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(19, 8,  2, 1, 1, 2, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(19, 10, 3, 2, 4, 1, 1, TRUE, TRUE, TRUE, TRUE, TRUE,  1);
=======
(13, 6, 0, 1, 0, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(13, 7, 1, 1, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(13, 9, 3, 3, 3, 3, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
>>>>>>> develop
 
=======
>>>>>>> develop
-- Feb 2026
(14, 2, 4, 2, 3, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(14, 4, 1, 1, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(14, 5, 1, 0, 0, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(14, 7, 1, 0, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(14, 8, 0, 1, 0, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(14, 10, 1, 2, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
-- Mar 2026
(15, 2, 3, 4, 2, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(15, 4, 2, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(15, 5, 1, 1, 0, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(15, 7, 1, 1, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(15, 8, 2, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(15, 10, 3, 2, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
-- Apr 2026
(16, 2, 2, 3, 1, 2, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(16, 4, 1, 0, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(16, 5, 1, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(16, 7, 0, 1, 0, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(16, 8, 1, 1, 0, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(16, 10, 2, 1, 2, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
-- May 2026
(17, 2, 1, 2, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(17, 4, 1, 1, 1, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(17, 5, 0, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(17, 7, 1, 0, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(17, 8, 1, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(17, 10, 2, 1, 1, 2, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
-- June 2026
(18, 2,  3, 2, 4, 2, 1, TRUE, TRUE, TRUE, TRUE, TRUE, 1),
(18, 4,  2, 1, 1, 3, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(18, 5,  0, 1, 0, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(18, 7,  1, 0, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(18, 8,  0, 1, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(18, 10, 2, 3, 1, 2, 1, TRUE, TRUE, TRUE, TRUE, TRUE, 1),
-- July 2026
(19, 2,  0, 0, 0, 0, 0, TRUE, FALSE, FALSE, FALSE, FALSE, 1),
(19, 4,  0, 0, 0, 0, 0, TRUE, FALSE, FALSE, FALSE, FALSE, 1),
(19, 5,  0, 0, 0, 0, 0, TRUE, FALSE, FALSE, FALSE, FALSE, 1),
(19, 7,  1, 0, 1, 0, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(19, 8,  2, 1, 1, 2, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1),
(19, 10, 3, 2, 4, 1, 1, TRUE, TRUE, TRUE, TRUE, TRUE,  1),
(19, 11, 1, 1, 0, 1, 0, TRUE, TRUE, TRUE, TRUE, FALSE, 1);
 
-- 6. SEED PURCHASES (Up to 3 purchases per category)
INSERT INTO purchases (monthly_stock_id, category_id, purchase_date, quantity, purchase_price, discount_price, quantity_per_unit, unit_price, discount_amount, created_by) VALUES
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> develop
-- Jan 2026 purchases
-- Monthly stock IDs for Jan 2026: 1(Stationery), 2(Chairs), 3(Tables), 4(Laptops), 5(Monitors), 6(Detergents), 7(Tools)
(1, 2, '2026-01-05', 20, 20000.00, 0.00, 1, 1000.00, 0.00, 1),
(1, 2, '2026-01-15', 15, 15000.00, 500.00, 1, 1000.00, 500.00, 1),
(1, 2, '2026-01-25', 10, 10000.00, 0.00, 1, 1000.00, 0.00, 1),
(2, 4, '2026-01-10', 10, 500000.00, 0.00, 1, 50000.00, 0.00, 1),
(2, 4, '2026-01-20', 5, 250000.00, 10000.00, 1, 50000.00, 10000.00, 1),
(3, 5, '2026-01-12', 5, 300000.00, 0.00, 1, 60000.00, 0.00, 1),
(3, 5, '2026-01-22', 3, 180000.00, 5000.00, 1, 60000.00, 5000.00, 1),
(4, 7, '2026-01-08', 3, 15000000.00, 0.00, 1, 5000000.00, 0.00, 1),
(4, 7, '2026-01-18', 2, 10000000.00, 200000.00, 1, 5000000.00, 200000.00, 1),
(5, 8, '2026-01-14', 6, 360000.00, 0.00, 1, 60000.00, 0.00, 1),
(5, 8, '2026-01-24', 4, 240000.00, 0.00, 1, 60000.00, 0.00, 1),
(6, 10, '2026-01-06', 15, 225000.00, 0.00, 1, 15000.00, 0.00, 1),
(6, 10, '2026-01-16', 10, 150000.00, 5000.00, 1, 15000.00, 5000.00, 1),
-- Feb 2026 purchases (monthly_stock_id: 8-14)
(8, 2, '2026-02-05', 20, 22000.00, 1000.00, 1, 1100.00, 1000.00, 1),
(9, 4, '2026-02-10', 8, 440000.00, 0.00, 1, 55000.00, 0.00, 1),
(10, 5, '2026-02-12', 4, 260000.00, 0.00, 1, 65000.00, 0.00, 1),
(11, 7, '2026-02-08', 4, 22000000.00, 0.00, 1, 5500000.00, 0.00, 1),
(12, 8, '2026-02-14', 8, 480000.00, 0.00, 1, 60000.00, 0.00, 1),
(13, 10, '2026-02-06', 12, 180000.00, 0.00, 1, 15000.00, 0.00, 1),
-- Mar 2026 purchases (monthly_stock_id: 15-21)
(15, 2, '2026-03-05', 15, 18000.00, 0.00, 1, 1200.00, 0.00, 1),
(16, 4, '2026-03-10', 7, 420000.00, 0.00, 1, 60000.00, 0.00, 1),
(17, 5, '2026-03-12', 6, 390000.00, 15000.00, 1, 65000.00, 15000.00, 1),
(18, 7, '2026-03-08', 3, 16500000.00, 0.00, 1, 5500000.00, 0.00, 1),
(19, 8, '2026-03-14', 5, 300000.00, 0.00, 1, 60000.00, 0.00, 1),
(20, 10, '2026-03-06', 10, 160000.00, 0.00, 1, 16000.00, 0.00, 1),
-- Apr 2026 purchases (monthly_stock_id: 22-28)
(22, 2, '2026-04-05', 18, 21600.00, 800.00, 1, 1200.00, 800.00, 1),
(23, 4, '2026-04-10', 6, 390000.00, 0.00, 1, 65000.00, 0.00, 1),
(24, 5, '2026-04-12', 4, 280000.00, 0.00, 1, 70000.00, 0.00, 1),
(25, 7, '2026-04-08', 5, 28000000.00, 500000.00, 1, 5600000.00, 500000.00, 1),
(26, 8, '2026-04-14', 7, 420000.00, 0.00, 1, 60000.00, 0.00, 1),
(27, 10, '2026-04-06', 14, 196000.00, 0.00, 1, 14000.00, 0.00, 1),
-- May 2026 purchases (monthly_stock_id: 29-35)
(29, 2, '2026-05-05', 20, 25600.00, 0.00, 1, 1280.00, 0.00, 1),
(30, 4, '2026-05-10', 9, 594000.00, 0.00, 1, 66000.00, 0.00, 1),
(31, 5, '2026-05-12', 5, 350000.00, 10000.00, 1, 70000.00, 10000.00, 1),
(32, 7, '2026-05-08', 3, 16800000.00, 0.00, 1, 5600000.00, 0.00, 1),
(33, 8, '2026-05-14', 5, 300000.00, 0.00, 1, 60000.00, 0.00, 1),
(34, 10, '2026-05-06', 12, 180000.00, 0.00, 1, 15000.00, 0.00, 1),
-- July 2026 purchases (monthly_stock_id: 36-43)
(40, 7,  '2026-07-10', 4, 22000000.00, 0.00, 1, 5500000.00, 0.00, 1),
<<<<<<< HEAD
(41, 8,  '2026-07-12', 5, 300000.00, 0.00, 1, 60000.00, 0.00, 1);
=======
-- Jan 2026 Purchases (High volume, up to 3 separate purchase dates per item)
(1, 2, '2026-01-05', 8, 12000.00, 11500.00, 1, 1500.00, 500.00, 1),
(1, 2, '2026-01-15', 10, 15000.00, 15000.00, 1, 1500.00, 0.00, 1),
(1, 2, '2026-01-25', 6, 9300.00, 9000.00, 1, 1550.00, 300.00, 1),
 
(2, 3, '2026-01-04', 10, 5000.00, 5000.00, 1, 500.00, 0.00, 1),
(2, 3, '2026-01-12', 12, 6000.00, 5800.00, 1, 500.00, 200.00, 1),
(2, 3, '2026-01-22', 8, 4400.00, 4400.00, 1, 550.00, 0.00, 1),
 
(3, 4, '2026-01-06', 10, 4500.00, 4500.00, 1, 450.00, 0.00, 1),
(3, 4, '2026-01-18', 15, 6750.00, 6500.00, 1, 450.00, 250.00, 1),
(3, 4, '2026-01-28', 5, 2400.00, 2400.00, 1, 480.00, 0.00, 1),
 
(4, 6, '2026-01-02', 15, 3000.00, 3000.00, 1, 200.00, 0.00, 1),
(4, 6, '2026-01-14', 10, 2000.00, 1900.00, 1, 200.00, 100.00, 1),
(4, 6, '2026-01-26', 10, 2200.00, 2200.00, 1, 220.00, 0.00, 1),
 
(5, 7, '2026-01-08', 20, 500.00, 500.00, 1, 25.00, 0.00, 1),
(5, 7, '2026-01-18', 20, 500.00, 480.00, 1, 25.00, 20.00, 1),
(5, 7, '2026-01-29', 10, 280.00, 280.00, 1, 28.00, 0.00, 1),
 
(6, 9, '2026-01-05', 30, 1200.00, 1200.00, 1, 40.00, 0.00, 1),
(6, 9, '2026-01-15', 30, 1200.00, 1150.00, 1, 40.00, 50.00, 1),
(6, 9, '2026-01-25', 20, 900.00, 900.00, 1, 45.00, 0.00, 1),
 
-- Feb 2026 Purchases
(7, 2, '2026-02-05', 5, 7750.00, 7750.00, 1, 1550.00, 0.00, 1),
(7, 2, '2026-02-15', 5, 7750.00, 7500.00, 1, 1550.00, 250.00, 1),
(7, 2, '2026-02-24', 5, 8000.00, 8000.00, 1, 1600.00, 0.00, 1),
(11,7, '2026-02-10', 20, 560.00, 560.00, 1, 28.00, 0.00, 1),
(11,7, '2026-02-22', 20, 560.00, 560.00, 1, 28.00, 0.00, 1),
(12,9, '2026-02-08', 20, 900.00, 900.00, 1, 45.00, 0.00, 1),
(12,9, '2026-02-20', 20, 900.00, 900.00, 1, 45.00, 0.00, 1),
 
-- Mar 2026 Purchases
(13,2, '2026-03-05', 5, 8000.00, 8000.00, 1, 1600.00, 0.00, 1),
(13,2, '2026-03-18', 10, 1600.00, 15500.00, 1, 1600.00, 500.00, 1),
(14,3, '2026-03-10', 10, 5500.00, 5500.00, 1, 550.00, 0.00, 1),
(14,3, '2026-03-25', 10, 5500.00, 5500.00, 1, 550.00, 0.00, 1),
(15,4, '2026-03-12', 5, 2400.00, 2400.00, 1, 480.00, 0.00, 1),
(15,4, '2026-03-22', 10, 4800.00, 4800.00, 1, 480.00, 0.00, 1),
(18,9, '2026-03-11', 20, 900.00, 900.00, 1, 45.00, 0.00, 1),
(18,9, '2026-03-24', 20, 920.00, 920.00, 1, 46.00, 0.00, 1),
 
-- Apr 2026 Purchases
(21,4, '2026-04-05', 10, 4800.00, 4800.00, 1, 480.00, 0.00, 1),
(21,4, '2026-04-20', 10, 5000.00, 4800.00, 1, 500.00, 200.00, 1),
(22,6, '2026-04-12', 10, 2200.00, 2200.00, 1, 220.00, 0.00, 1),
(22,6, '2026-04-25', 10, 2200.00, 2200.00, 1, 220.00, 0.00, 1),
(23,7, '2026-04-08', 15, 420.00, 420.00, 1, 28.00, 0.00, 1),
(23,7, '2026-04-22', 15, 450.00, 450.00, 1, 30.00, 0.00, 1),
(24,9, '2026-04-10', 20, 920.00, 920.00, 1, 46.00, 0.00, 1),
(24,9, '2026-04-24', 20, 920.00, 920.00, 1, 46.00, 0.00, 1),
 
-- May 2026 Purchases
(26,3, '2026-05-05', 5, 2750.00, 2750.00, 1, 550.00, 0.00, 1),
(26,3, '2026-05-20', 10, 5600.00, 5600.00, 1, 560.00, 0.00, 1),
(30,9, '2026-05-12', 20, 920.00, 920.00, 1, 46.00, 0.00, 1),
(30,9, '2026-05-26', 20, 960.00, 960.00, 1, 48.00, 0.00, 1),
 
-- June 2026 Purchases
(33,4, '2026-06-10', 5, 2400.00, 2400.00, 1, 480.00, 0.00, 1),
(33,4, '2026-06-22', 10, 4900.00, 4900.00, 1, 490.00, 0.00, 1),
(35,7, '2026-06-05', 15, 450.00, 450.00, 1, 30.00, 0.00, 1),
(35,7, '2026-06-18', 15, 450.00, 450.00, 1, 30.00, 0.00, 1),
(36,9, '2026-06-12', 20, 960.00, 960.00, 1, 48.00, 0.00, 1),
(36,9, '2026-06-28', 20, 960.00, 960.00, 1, 48.00, 0.00, 1),
 
-- July 2026 Purchases 
(37,2, '2026-07-02', 0, 0.00,    0.00,    1, 0.00,    0.00,   1),
(38,4, '2026-07-04', 0, 0.00,    0.00,    1, 0.00,    0.00,   1),
 
(39, 3, '2026-07-02', 5, 2800.00, 2800.00, 1, 560.00, 0.00, 1),
(39, 3, '2026-07-12', 5, 2800.00, 2800.00, 1, 560.00, 0.00, 1),
(39, 3, '2026-07-22', 5, 2900.00, 2900.00, 1, 580.00, 0.00, 1),
 
(40, 6, '2026-07-05', 5, 1150.00, 1150.00, 1, 230.00, 0.00, 1),
(40, 6, '2026-07-15', 5, 1150.00, 1100.00, 1, 230.00, 50.00, 1),
(40, 6, '2026-07-25', 5, 1200.00, 1200.00, 1, 240.00, 0.00, 1),
 
(41, 7, '2026-07-04', 10, 300.00, 300.00, 1, 30.00, 0.00, 1),
(41, 7, '2026-07-14', 10, 300.00, 300.00, 1, 30.00, 0.00, 1),
(41, 7, '2026-07-24', 10, 320.00, 320.00, 1, 32.00, 0.00, 1);
>>>>>>> develop
=======
(41, 8,  '2026-07-12', 5, 300000.00, 0.00, 1, 60000.00, 0.00, 1),
(43, 11, '2026-07-18', 6, 102000.00, 2000.00, 1, 17000.00, 2000.00, 1);
>>>>>>> develop
