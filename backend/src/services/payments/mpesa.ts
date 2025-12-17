/**
 * M-Pesa Daraja API Service
 * Mirrors the Flask MpesaClient class
 */
import axios from 'axios';

interface STKPushResult {
    success: boolean;
    checkoutRequestId?: string;
    merchantRequestId?: string;
    message: string;
}

interface CallbackData {
    success: boolean;
    resultCode: number;
    resultDesc: string;
    checkoutRequestId: string;
    merchantRequestId: string;
    amount?: number;
    mpesaReceipt?: string;
    phoneNumber?: string;
    transactionDate?: string;
}

export class MpesaClient {
    private consumerKey: string;
    private consumerSecret: string;
    private shortcode: string;
    private passkey: string;
    private callbackUrl: string;
    private baseUrl: string;
    private accessToken: string | null = null;
    private tokenExpiry: Date | null = null;

    constructor() {
        this.consumerKey = process.env.MPESA_CONSUMER_KEY || '';
        this.consumerSecret = process.env.MPESA_CONSUMER_SECRET || '';
        this.shortcode = process.env.MPESA_SHORTCODE || '174379';
        this.passkey = process.env.MPESA_PASSKEY || '';
        this.callbackUrl = process.env.MPESA_CALLBACK_URL || '';

        const env = process.env.MPESA_ENV || 'sandbox';
        this.baseUrl = env === 'production'
            ? 'https://api.safaricom.co.ke'
            : 'https://sandbox.safaricom.co.ke';
    }

    /**
     * Get OAuth access token
     */
    async getAccessToken(): Promise<string | null> {
        // Return cached token if still valid
        if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
            return this.accessToken;
        }

        try {
            const credentials = Buffer.from(
                `${this.consumerKey}:${this.consumerSecret}`
            ).toString('base64');

            const response = await axios.get(
                `${this.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
                {
                    headers: {
                        Authorization: `Basic ${credentials}`,
                    },
                }
            );

            this.accessToken = response.data.access_token;
            this.tokenExpiry = new Date(Date.now() + 50 * 60 * 1000); // 50 minutes

            return this.accessToken;
        } catch (error) {
            console.error('M-Pesa OAuth Error:', error);
            return null;
        }
    }

    /**
     * Generate password for STK Push
     */
    private generatePassword(): { password: string; timestamp: string } {
        const timestamp = new Date()
            .toISOString()
            .replace(/[^0-9]/g, '')
            .slice(0, 14);

        const passwordStr = `${this.shortcode}${this.passkey}${timestamp}`;
        const password = Buffer.from(passwordStr).toString('base64');

        return { password, timestamp };
    }

    /**
     * Format phone number to 254XXXXXXXXX format
     */
    formatPhoneNumber(phone: string): string {
        phone = phone.replace(/[\s-]/g, '');

        if (phone.startsWith('+')) {
            phone = phone.slice(1);
        }

        if (phone.startsWith('0')) {
            phone = '254' + phone.slice(1);
        } else if (!phone.startsWith('254')) {
            phone = '254' + phone;
        }

        return phone;
    }

    /**
     * Initiate STK Push
     */
    async stkPush(
        phoneNumber: string,
        amount: number,
        accountReference: string,
        transactionDesc: string = 'Payment'
    ): Promise<STKPushResult> {
        const accessToken = await this.getAccessToken();

        if (!accessToken) {
            return {
                success: false,
                message: 'Failed to get M-Pesa access token',
            };
        }

        const { password, timestamp } = this.generatePassword();
        const phone = this.formatPhoneNumber(phoneNumber);

        try {
            const response = await axios.post(
                `${this.baseUrl}/mpesa/stkpush/v1/processrequest`,
                {
                    BusinessShortCode: this.shortcode,
                    Password: password,
                    Timestamp: timestamp,
                    TransactionType: 'CustomerPayBillOnline',
                    Amount: Math.floor(amount),
                    PartyA: phone,
                    PartyB: this.shortcode,
                    PhoneNumber: phone,
                    CallBackURL: this.callbackUrl,
                    AccountReference: accountReference.slice(0, 12),
                    TransactionDesc: transactionDesc.slice(0, 13),
                },
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            if (response.data.ResponseCode === '0') {
                return {
                    success: true,
                    checkoutRequestId: response.data.CheckoutRequestID,
                    merchantRequestId: response.data.MerchantRequestID,
                    message: 'STK Push sent successfully. Check your phone.',
                };
            }

            return {
                success: false,
                message: response.data.ResponseDescription || 'STK Push failed',
            };
        } catch (error: any) {
            console.error('M-Pesa STK Push Error:', error.response?.data || error);
            return {
                success: false,
                message: error.response?.data?.errorMessage || 'Network error',
            };
        }
    }

    /**
     * Query transaction status
     */
    async queryTransaction(checkoutRequestId: string): Promise<any> {
        const accessToken = await this.getAccessToken();

        if (!accessToken) {
            return { success: false, message: 'Failed to get access token' };
        }

        const { password, timestamp } = this.generatePassword();

        try {
            const response = await axios.post(
                `${this.baseUrl}/mpesa/stkpushquery/v1/query`,
                {
                    BusinessShortCode: this.shortcode,
                    Password: password,
                    Timestamp: timestamp,
                    CheckoutRequestID: checkoutRequestId,
                },
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            const resultCode = response.data.ResultCode;

            if (resultCode === '0' || resultCode === 0) {
                return { success: true, status: 'completed', message: 'Transaction completed' };
            } else if (resultCode === '1032') {
                return { success: false, status: 'cancelled', message: 'Transaction cancelled by user' };
            } else if (resultCode === '1037') {
                return { success: false, status: 'timeout', message: 'Transaction timed out' };
            }

            return { success: false, status: 'pending', message: 'Transaction pending' };
        } catch (error: any) {
            console.error('M-Pesa Query Error:', error);
            return { success: false, status: 'error', message: 'Query error' };
        }
    }

    /**
     * Parse callback data
     */
    static parseCallback(callbackData: any): CallbackData | null {
        try {
            const body = callbackData?.Body || {};
            const stkCallback = body.stkCallback || {};

            const resultCode = stkCallback.ResultCode;
            const resultDesc = stkCallback.ResultDesc || '';
            const checkoutRequestId = stkCallback.CheckoutRequestID || '';
            const merchantRequestId = stkCallback.MerchantRequestID || '';

            const result: CallbackData = {
                success: resultCode === 0,
                resultCode,
                resultDesc,
                checkoutRequestId,
                merchantRequestId,
            };

            // Parse metadata if successful
            if (resultCode === 0) {
                const items = stkCallback.CallbackMetadata?.Item || [];

                for (const item of items) {
                    if (item.Name === 'Amount') result.amount = item.Value;
                    if (item.Name === 'MpesaReceiptNumber') result.mpesaReceipt = item.Value;
                    if (item.Name === 'TransactionDate') result.transactionDate = String(item.Value);
                    if (item.Name === 'PhoneNumber') result.phoneNumber = String(item.Value);
                }
            }

            return result;
        } catch (error) {
            console.error('M-Pesa Callback Parse Error:', error);
            return null;
        }
    }
}

// Singleton instance
export const mpesaClient = new MpesaClient();
export default MpesaClient;
