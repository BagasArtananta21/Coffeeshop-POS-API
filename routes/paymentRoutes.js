import express from "express";
import { handleNotification } from "../controllers/paymentController.js";

const router = express.Router();
router.route("/midtrans/notification").post(handleNotification);

export default router;