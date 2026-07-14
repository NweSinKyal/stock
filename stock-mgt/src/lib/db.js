import mysql from "mysql2/promise";
import { AppError } from "./errors";
export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 30,
  charset: "utf8mb4",
});

// Helper function to execute queries
export async function executeQuery(query, params = []) {
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.execute(
      `SET SESSION sql_mode=(SELECT REPLACE(@@sql_mode,'ONLY_FULL_GROUP_BY',''))`,
    );
    const [results] = await connection.execute(query, params);
    return results;
  } catch (error) {
    console.info(error);
    throw new AppError("Database server connection failed.", 500, "db");
  } finally {
    if (connection) {
      connection.release();
    }
  }
}
