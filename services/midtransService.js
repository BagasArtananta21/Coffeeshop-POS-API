import crypto from 'crypto';

const BASE_URL = 'https://api.sandbox.midtrans.com';

const midtransRequest = async (method, path, body) => {
    const auth = Buffer.from(`${process.env.MIDTRANS_SERVER_KEY}:`).toString('base64');

    const response = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Basic ${auth}`,
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(10000),
    });
    const data = await response.json();

    const code = Number(data.status_code);
    const isExpired = code === 407;

    if (!isExpired && (!response.ok || code >= 400)) {
        const err = new Error(`Midtrans: ${data.status_message || 'request gagal'}`);
        err.statusCode = 502;
        err.midtransCode = code;
        throw err;
    }
    return data;
};

export const chargeQris = ({ order_id, gross_amount }) => {
    return midtransRequest('POST', '/v2/charge', {
        payment_type: 'qris',
        transaction_details: {
            order_id,
            gross_amount
        },
        custom_expiry: {
            expiry_duration: 15,
            unit: 'minute'
        },
    })
}

export const getPaymentStatus = (order_id) => {
    return midtransRequest('GET', `/v2/${order_id}/status`);
}

export const cancelPayment = (order_id) => {
    return midtransRequest('POST', `/v2/${order_id}/cancel`);
}

export const isValidSignature = (body) => {
    const key = process.env.MIDTRANS_SIGNATURE_KEY;
    if (!key) throw new Error('MIDTRANS_SIGNATURE_KEY belum diisi');

    const expected = crypto.createHash('sha512')
        .update(`${body.order_id}${body.status_code}${body.gross_amount}${key}`)
        .digest('hex');

    const a = Buffer.from(expected);
    const b = Buffer.from(String(body.signature_key));
    return a.length === b.length && crypto.timingSafeEqual(a,b);
};