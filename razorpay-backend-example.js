// *** RAZORPAY BACKEND INTEGRATION EXAMPLE ***
// This file shows how to implement Razorpay payment gateway on your backend server
// You need to implement this on your Node.js/PHP/Python backend

const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const app = express();

app.use(express.json());

// *** RAZORPAY CONFIGURATION - YOUR ACTUAL CREDENTIALS ***
const RAZORPAY_CONFIG = {
    KEY_ID: 'rzp_test_RQzfg3fu80yr5q',      // Your Razorpay Key ID
    KEY_SECRET: 'm975N5EYV3sNrHaUuI8soYiA'  // Your Razorpay Key Secret
};

// Initialize Razorpay instance
const razorpay = new Razorpay({
    key_id: RAZORPAY_CONFIG.KEY_ID,
    key_secret: RAZORPAY_CONFIG.KEY_SECRET
});

// API endpoint to create Razorpay order
app.post('/api/create-razorpay-order', async (req, res) => {
    try {
        const { amount, currency = 'INR', receipt } = req.body;

        const options = {
            amount: amount * 100, // Amount in paise
            currency: currency,
            receipt: receipt || 'FTS_' + Date.now()
        };

        const order = await razorpay.orders.create(options);
        
        res.json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency
        });

    } catch (error) {
        console.error('Razorpay order creation error:', error);
        res.json({
            success: false,
            message: 'Order creation failed'
        });
    }
});

// Razorpay payment verification
app.post('/api/verify-payment', (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        // Create signature for verification
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', RAZORPAY_CONFIG.KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        if (expectedSignature === razorpay_signature) {
            // Payment verified successfully
            console.log('Payment verified for order:', razorpay_order_id);
            
            // Update your database with payment success
            // Send confirmation email to donor
            // Update donation statistics
            
            res.json({
                success: true,
                message: 'Payment verified successfully'
            });
        } else {
            console.log('Payment verification failed');
            res.json({
                success: false,
                message: 'Payment verification failed'
            });
        }
    } catch (error) {
        console.error('Payment verification error:', error);
        res.json({
            success: false,
            message: 'Verification error'
        });
    }
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});

// *** SETUP INSTRUCTIONS ***
/*
1. Install required packages:
   npm install express razorpay crypto

2. Razorpay credentials are already configured:
   - Key ID: rzp_test_RQzfg3fu80yr5q
   - Key Secret: m975N5EYV3sNrHaUuI8soYiA

3. Frontend is already configured with your test credentials

4. For production:
   - Replace test keys with live keys from Razorpay dashboard
   - Ensure SSL certificate is properly configured
   - Update webhook URLs if needed

5. Test the integration:
   - Use test card: 4111 1111 1111 1111
   - Any future expiry date and CVV
*/