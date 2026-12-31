import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";
import Payment from "../models/Payment.js";
import Stock from "../models/Stock.js";
import Ingredient from "../models/Ingredient.js";
import Shift from "../models/Shift.js";

export const releaseOrder = (transactionId, { orderStatus, paymentStatus }) => {
    return mongoose.connection.transaction(async (session) => {
        const order = await Transaction.findOneAndUpdate(
            { _id: transactionId, status: 'pending' },
            { $set: { status: orderStatus } },
            { session, returnDocument: 'after' }
        );

        if (!order) {
            await Payment.updateOne(
                { transaction_id: transactionId, status: 'pending' },
                { $set: { status: paymentStatus } },
                { session }
            );
            return null;
        }

        const entries = await Stock.find(
            { reference_id: transactionId, adjustment_type: 'sales_deduction' }
        ).session(session);

        for (const entry of entries) {
            const returned = -entry.quantity_changed;
            await Ingredient.updateOne(
                { _id:entry.ingredient_id },
                { $inc: { current_stock: returned } },
                { session }
            );

            await Stock.create([{
                ingredient_id: entry.ingredient_id,
                quantity_changed: returned,
                cost_per_unit: entry.cost_per_unit,
                adjustment_type: 'payment_release',
                reference_id: transactionId,
                recorded_by: entry.recorded_by
            }], { session });
        }

        await Payment.updateOne(
            { transaction_id: transactionId },
            { $set: { status: paymentStatus } },
            { session }
        );
        return order;
    });
}

export const settleOrder = (transactionId, paidAt) => {
    return mongoose.connection.transaction(async (session) => {
        const order = await Transaction.findOneAndUpdate(
            { _id: transactionId, status: 'pending' },
            { $set: { status: 'success', paid_at: paidAt } },
            { session, returnDocument: 'after' }
        );

        if (!order) {
            await Payment.updateOne(
                { transaction_id: transactionId, status: { $ne: 'settlement' } },
                { $set: { status: 'settlement', paid_at: paidAt, needs_review: true } },
                { session }
            );
            return null;
        } 

        await Shift.updateOne(
            { _id: order.shift_id },
            { $inc: { total_qris_sales: order.total_amount } },
            { session }
        );

        await Payment.updateOne(
            { transaction_id: transactionId },
            { $set: { status: 'settlement', paid_at: paidAt }},
            { session }
        );
        return order;
    });
};

const parseWib = (time) => new Date(`${time.replace(' ', 'T')}+07:00`);

export const applyMidtransStatus = async (data) => {
    const payment = await Payment.findOne({ order_id: data.order_id});
    if (!payment || Number(data.gross_amount) !== payment.gross_amount) {
        const err = new Error('Data pembayaran tidak valid');
        err.statusCode = 400;
        throw err;
    }

    const id = payment.transaction_id;
    switch (data.transaction_status) {
        case 'settlement':
            return settleOrder(id, data.settlement_time ? parseWib(data.settlement_time) : new Date());
        case 'expire':
            return releaseOrder(id, { orderStatus: 'expired', paymentStatus: 'expire' });
        case 'deny':
            return releaseOrder(id, { orderStatus: 'failed', paymentStatus: 'deny' });
        case 'cancel':
            return releaseOrder(id, { orderStatus: 'voided', paymentStatus: 'cancel' });
        default:
            return null;
    }
};