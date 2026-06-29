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
-- node -e "console.log(require('./node_modules/bcryptjs').hashSync('password', 10))"

