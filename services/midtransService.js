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

    if (!response.ok || Number(data.status_code) >= 400) {
        const err = new Error(`Midtrans: ${data.status_message || 'request gagal'}`);
        err.statusCode = 502;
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