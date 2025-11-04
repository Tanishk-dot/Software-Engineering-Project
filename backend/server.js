"" 
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";
import userRoutes from "./routes/users.js";
import campaignRoutes from "./routes/campaigns.js";
import couponRoutes from "./routes/coupons.js";
import redemptionRoutes from "./routes/redemptions.js";
import reportRoutes from "./routes/reports.js";


dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// DB Connection Test
pool.getConnection()
  .then(() => console.log("✅ Connected to MySQL Database"))
  .catch(err => console.error("❌ DB Connection Failed:", err));

// Routes
app.use("/api/users", userRoutes);
app.use("/api/campaigns", campaignRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/redemptions", redemptionRoutes);
app.use("/api/reports", reportRoutes);




const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
