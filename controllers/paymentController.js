import Payment from "../models/Payment.js";
import { isValidSignature, getPaymentStatus } from "../services/midtransService.js";
import { applyMidtransStatus } from "../services/paymentService.js";

export const handleNotification = async (req, res) => {
    const body = req.body || {};
    if (!isValidSignature(body)) {
        return res.status(403).json({ message: 'Signature tidak valid' })
    }

    await Payment.updateOne({
        order_id: body.order_id
    }, { $set: { last_notification: body } });

    const data = await getPaymentStatus(body.order_id);
    await applyMidtransStatus(data);
    res.json({ message: 'OK' })
}