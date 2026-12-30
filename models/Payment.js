import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
    {
        transaction_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', required: true},
        order_id: {type: String, required: true, unique: true},
        midtrans_transaction_id: {type: String, default: null},
        qr_string: {type: String, default: null},
        qr_url: {type: String, default: null},
        gross_amount: {type: Number, required: true, min: 0},
        status: {type: String, enum: ['pending', 'settlement', 'expire', 'deny', 'cancel'], default: 'pending'},
        expires_at: {type: Date, default: null},
        paid_at: {type: Date, default: null},

        last_notification: {type: mongoose.Schema.Types.Mixed, default: null},
        needs_review: {type: Boolean, default: false},
    }
)

paymentSchema.index({ status: 1, expires_at: 1 });

export default mongoose.model('Payment', paymentSchema);