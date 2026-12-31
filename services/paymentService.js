import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";
import Payment from "../models/Payment.js";
import Stock from "../models/Stock.js";
import Ingredient from "../models/Ingredient.js";

export const releaseOrder = (transactionId, { orderStatus, paymentStatus }) => {
    return mongoose.connection.transaction(async (session) => {
        const order = await Transaction.findOneAndUpdate(
            { _id: transactionId, status: 'pending' },
            { $set: { status: orderStatus } },
            { session, returnDocument: 'after' }
        );

        if (!order) return null;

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