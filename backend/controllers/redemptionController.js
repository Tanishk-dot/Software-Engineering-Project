"" 
import pool from "../db.js";

export const getRedemptions = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM redemptions");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching redemptions" });
  }
};
