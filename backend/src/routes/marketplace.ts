/**
 * Marketplace Routes - Stub
 * TODO: Implement full marketplace logic
 */
import { Router, Request, Response } from 'express';
import passport from 'passport';
import { PrismaClient } from '@prisma/client';
import { mpesaClient, MpesaClient } from '../services/payments/mpesa';

const router = Router();
const prisma = new PrismaClient();

const auth = passport.authenticate('jwt', { session: false });

/**
 * GET /api/marketplace/products
 */
router.get('/products', async (req: Request, res: Response) => {
    try {
        const products = await prisma.product.findMany({
            where: { isActive: true, stock: { gt: 0 } },
            include: {
                seller: {
                    select: { businessName: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

/**
 * POST /api/marketplace/checkout/:productId
 */
router.post('/checkout/:productId', auth, async (req: Request, res: Response) => {
    try {
        const { phoneNumber, deliveryAddress, paymentMethod } = req.body;
        const user = req.user as any;
        const productId = parseInt(req.params.productId);

        // Get buyer profile
        const buyer = await prisma.buyer.findUnique({
            where: { userId: user.userId },
        });

        if (!buyer) {
            return res.status(403).json({ error: 'Buyer profile required' });
        }

        // Get product
        const product = await prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product || !product.isActive || product.stock <= 0) {
            return res.status(400).json({ error: 'Product not available' });
        }

        if (paymentMethod === 'mpesa') {
            // Create payment record
            const payment = await prisma.payment.create({
                data: {
                    buyerId: buyer.id,
                    productId: product.id,
                    amount: product.price,
                    paymentMethod: 'MPESA',
                },
            });

            // Create order
            const order = await prisma.order.create({
                data: {
                    buyerId: buyer.id,
                    productId: product.id,
                    paymentId: payment.id,
                    totalAmount: product.price,
                    phoneNumber: mpesaClient.formatPhoneNumber(phoneNumber),
                    deliveryAddress,
                },
            });

            // Initiate STK Push
            const result = await mpesaClient.stkPush(
                phoneNumber,
                product.price,
                `ORD${order.id}`,
                product.name.slice(0, 13)
            );

            if (result.success) {
                await prisma.payment.update({
                    where: { id: payment.id },
                    data: { checkoutRequestId: result.checkoutRequestId },
                });

                res.json({
                    success: true,
                    orderId: order.id,
                    message: result.message,
                });
            } else {
                // Cleanup on failure
                await prisma.order.delete({ where: { id: order.id } });
                await prisma.payment.delete({ where: { id: payment.id } });
                res.status(400).json({ error: result.message });
            }
        } else {
            res.status(400).json({ error: 'Payment method not supported yet' });
        }
    } catch (error) {
        console.error('Checkout error:', error);
        res.status(500).json({ error: 'Checkout failed' });
    }
});

/**
 * POST /api/marketplace/mpesa/callback
 * M-Pesa webhook
 */
router.post('/mpesa/callback', async (req: Request, res: Response) => {
    try {
        const callbackData = req.body;
        console.log('M-Pesa Callback:', JSON.stringify(callbackData));

        const result = MpesaClient.parseCallback(callbackData);

        if (!result) {
            return res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
        }

        const payment = await prisma.payment.findFirst({
            where: { checkoutRequestId: result.checkoutRequestId },
        });

        if (payment) {
            if (result.success) {
                await prisma.payment.update({
                    where: { id: payment.id },
                    data: {
                        status: 'COMPLETED',
                        transactionId: result.mpesaReceipt,
                        completedAt: new Date(),
                    },
                });

                await prisma.order.updateMany({
                    where: { paymentId: payment.id },
                    data: {
                        deliveryStatus: 'PROCESSING',
                        mpesaReceipt: result.mpesaReceipt,
                    },
                });

                // Decrease stock
                await prisma.product.update({
                    where: { id: payment.productId },
                    data: { stock: { decrement: 1 } },
                });
            } else {
                await prisma.payment.update({
                    where: { id: payment.id },
                    data: { status: 'FAILED' },
                });
            }
        }

        res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
    } catch (error) {
        console.error('M-Pesa callback error:', error);
        res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
    }
});

/**
 * GET /api/marketplace/orders
 */
router.get('/orders', auth, async (req: Request, res: Response) => {
    try {
        const user = req.user as any;

        const buyer = await prisma.buyer.findUnique({
            where: { userId: user.userId },
        });

        if (!buyer) {
            return res.json([]);
        }

        const orders = await prisma.order.findMany({
            where: { buyerId: buyer.id },
            include: {
                product: true,
                payment: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

/**
 * GET /api/marketplace/role-status
 * Check user's eligibility for buyer/seller roles
 */
router.get('/role-status', auth, async (req: Request, res: Response) => {
    try {
        const user = req.user as any;

        // Check if already buyer/seller
        const buyer = await prisma.buyer.findUnique({
            where: { userId: user.userId },
        });
        const seller = await prisma.seller.findUnique({
            where: { userId: user.userId },
        });

        // Count completed challenges by difficulty using ChallengeSolve model
        const completedChallenges = await prisma.challengeSolve.findMany({
            where: {
                userId: user.userId,
            },
            include: {
                challenge: true,
            },
        });

        const easyCompleted = completedChallenges.filter(
            c => c.challenge.difficulty === 'easy'
        ).length;
        const hardCompleted = completedChallenges.filter(
            c => c.challenge.difficulty === 'hard'
        ).length;

        res.json({
            isBuyer: !!buyer,
            isSeller: !!seller,
            easyCompleted,
            hardCompleted,
            buyerEligible: easyCompleted >= 3,
            sellerEligible: hardCompleted >= 3,
        });
    } catch (error) {
        console.error('Role status error:', error);
        res.status(500).json({ error: 'Failed to get role status' });
    }
});

/**
 * POST /api/marketplace/register-role
 * Register as buyer, seller, or enthusiast
 */
router.post('/register-role', auth, async (req: Request, res: Response) => {
    try {
        const user = req.user as any;
        const { role } = req.body;

        if (!['buyer', 'seller', 'enthusiast'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role' });
        }

        // Get full user
        const fullUser = await prisma.user.findUnique({
            where: { id: user.userId },
        });

        if (!fullUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Enthusiast just goes to challenges, no DB update needed
        if (role === 'enthusiast') {
            return res.json({ message: 'Welcome! Start solving challenges.' });
        }

        // Count completed challenges by difficulty
        const completedChallenges = await prisma.challengeSolve.findMany({
            where: {
                userId: user.userId,
            },
            include: {
                challenge: true,
            },
        });

        const easyCompleted = completedChallenges.filter(
            c => c.challenge.difficulty === 'easy'
        ).length;
        const hardCompleted = completedChallenges.filter(
            c => c.challenge.difficulty === 'hard'
        ).length;

        if (role === 'buyer') {
            if (easyCompleted < 3) {
                return res.status(400).json({
                    error: `Complete ${3 - easyCompleted} more easy challenges to become a buyer`,
                });
            }

            // Check if already buyer
            const existingBuyer = await prisma.buyer.findUnique({
                where: { userId: user.userId },
            });

            if (existingBuyer) {
                return res.status(400).json({ error: 'Already registered as buyer' });
            }

            // Create buyer profile
            await prisma.buyer.create({
                data: {
                    userId: user.userId,
                    displayName: fullUser.username,
                },
            });

            return res.json({ message: 'Successfully registered as Buyer!' });
        }

        if (role === 'seller') {
            if (hardCompleted < 3) {
                return res.status(400).json({
                    error: `Complete ${3 - hardCompleted} more hard challenges to become a seller`,
                });
            }

            // Check if already seller
            const existingSeller = await prisma.seller.findUnique({
                where: { userId: user.userId },
            });

            if (existingSeller) {
                return res.status(400).json({ error: 'Already registered as seller' });
            }

            // Create seller profile
            await prisma.seller.create({
                data: {
                    userId: user.userId,
                    businessName: fullUser.username + "'s Store",
                    description: 'New seller on Momento',
                    isVerified: 0,
                },
            });

            return res.json({ message: 'Successfully registered as Seller!' });
        }
    } catch (error) {
        console.error('Register role error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

export default router;

