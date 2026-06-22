import mysql from "mysql2/promise";
import { AppError } from "./errors";
export const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  database: "stock_mgt",
});

// Helper function to execute queries
export async function executeQuery(query, params = []) {
  let connection;
  try {
    connection = await pool.getConnection();
    const [results] = await connection.execute(query, params);
    return results;
  } catch (error) {
    throw new AppError(
      "Database server connection failed. Please verify if the database is running.",
      500,
      null,
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}
