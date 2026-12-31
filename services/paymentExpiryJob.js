import Payment from "../models/Payment.js";
import { getPaymentStatus } from "./midtransService.js";
import { applyMidtransStatus, releaseOrder } from "./paymentService.js";

const checkExpiredPayments = async () => {
    const payments = await Payment.find({
        status: 'pending',
        expires_at: { $lte: new Date() },
    });

    for (const payment of payments) {
        try {
            const data = await getPaymentStatus(payment.order_id);
            await applyMidtransStatus(data);
        } catch (err) {
            console.error(`Gagal cek ${payment.order_id}:`, err.message);
            if (err.midtransCode === 404) {
                await releaseOrder(payment.transaction_id, { orderStatus: 'failed', paymentStatus: 'deny'})
                .catch(e => console.error(`Gagal melepas ${payment.order_id}:`, e.message));
            }
        }
    }
};

export const startPaymentExpiryJob = () => {
    setInterval(() => {
        checkExpiredPayments().catch(err => console.error('Job pemayaran gagal:', err.message));
    }, 60 * 1000);
};