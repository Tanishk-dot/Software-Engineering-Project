"" 
import express from "express";
import { getRedemptions } from "../controllers/redemptionController.js";
const router = express.Router();

router.get("/", getRedemptions);
export default router;
