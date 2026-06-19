
import mysql from 'mysql2/promise';


const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'stock_management',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4'
});

export default pool;

// Helper function to execute queries
export async function executeQuery(query, params = []) {
    let connection;
    try {
        connection = await pool.getConnection();
        const [results] = await connection.execute(query, params);
        return results;
    } catch (error) {
        console.error('Database error:', error);
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
}

// Find user by email
export async function findUserByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ? AND status = "active"';
    const users = await executeQuery(query, [email]);
    return users[0] || null;
}