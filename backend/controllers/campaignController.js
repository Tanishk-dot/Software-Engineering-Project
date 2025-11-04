"" 
import pool from "../db.js";

export const getAllCampaigns = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM campaigns");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching campaigns" });
  }
};

export const createCampaign = async (req, res) => {
  const { merchant_id, name, type, discount, start_date, end_date, max_redemptions } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO campaigns (merchant_id, name, type, discount, start_date, end_date, max_redemptions) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [merchant_id, name, type, discount, start_date, end_date, max_redemptions]
    );
    res.status(201).json({ message: "Campaign created", id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Error creating campaign" });
  }
};
