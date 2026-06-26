USE stock_mgt;

-- 1. SEED USERS (Password represents 'password' hash standard placeholder)
INSERT INTO users (name, email, password) VALUES
('Admin User', 'admin@example.com', '2b$10$3Giywf4PPBkQXoj.RqexE.TGxBxL5oS8RDBRPwFFtyRr2jgqTj45e'),
('Wai Linn Naing', 'wailinnaig@example.com', '2b$10$3Giywf4PPBkQXoj.RqexE.TGxBxL5oS8RDBRPwFFtyRr2jgqTj45e'),
('Kyaw Zaw', 'kyawzaw@example.com', '2b$10$3Giywf4PPBkQXoj.RqexE.TGxBxL5oS8RDBRPwFFtyRr2jgqTj45e'),
('Hein Aung San', 'heinaungsan@example.com', '2b$10$3Giywf4PPBkQXoj.RqexE.TGxBxL5oS8RDBRPwFFtyRr2jgqTj45e'),
('Banyar Tun', 'banyartun@example.com', '2b$10$3Giywf4PPBkQXoj.RqexE.TGxBxL5oS8RDBRPwFFtyRr2jgqTj45e'),
('Ei Chaw Phyu', 'eichawphyu@example.com', '2b$10$3Giywf4PPBkQXoj.RqexE.TGxBxL5oS8RDBRPwFFtyRr2jgqTj45e'),
('Su Su San', 'sususan@example.com', '2b$10$3Giywf4PPBkQXoj.RqexE.TGxBxL5oS8RDBRPwFFtyRr2jgqTj45e');

-- if we want the password you want you can replace the password by running this cmd in your termianl that must be in your project root folder
-- node -e "console.log(require('./node_modules/bcryptjs').hashSync('password', 10))"

