/**
 * Admin Routes - Full Implementation
 */
import { Router, Request, Response, NextFunction } from 'express';
import passport from 'passport';
import { PrismaClient } from '@prisma/client';
import { AESCipher, CaesarCipher, VigenereCipher, xorEncrypt, hashSHA256 } from '../services/crypto';

const router = Router();
const prisma = new PrismaClient();

const auth = passport.authenticate('jwt', { session: false });

// Admin check middleware
const adminRequired = (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;
    if (!user?.isAdmin) {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
};

/**
 * GET /api/admin/dashboard
 */
router.get('/dashboard', auth, adminRequired, async (req: Request, res: Response) => {
    try {
        const [userCount, challengeCount, productCount, orderCount, recentUsers, recentSolves] = await Promise.all([
            prisma.user.count(),
            prisma.challenge.count(),
            prisma.product.count(),
            prisma.order.count(),
            prisma.user.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                select: { id: true, username: true, createdAt: true },
            }),
            prisma.challengeSolve.findMany({
                take: 10,
                orderBy: { solvedAt: 'desc' },
                include: {
                    user: { select: { username: true } },
                    challenge: { select: { title: true, points: true } },
                },
            }),
        ]);

        res.json({
            users: userCount,
            challenges: challengeCount,
            products: productCount,
            orders: orderCount,
            recentUsers,
            recentSolves,
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
});

/**
 * GET /api/admin/users
 */
router.get('/users', auth, adminRequired, async (req: Request, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                username: true,
                email: true,
                isAdmin: true,
                isActive: true,
                createdAt: true,
                buyer: { select: { id: true } },
                seller: { select: { id: true } },
                _count: { select: { challengeSolves: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

/**
 * PUT /api/admin/users/:id
 */
router.put('/users/:id', auth, adminRequired, async (req: Request, res: Response) => {
    try {
        const { isAdmin, isActive } = req.body;

        await prisma.user.update({
            where: { id: req.params.id },
            data: {
                ...(isAdmin !== undefined && { isAdmin }),
                ...(isActive !== undefined && { isActive }),
            },
        });

        res.json({ message: 'User updated' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update user' });
    }
});

/**
 * DELETE /api/admin/users/:id
 */
router.delete('/users/:id', auth, adminRequired, async (req: Request, res: Response) => {
    try {
        await prisma.user.update({
            where: { id: req.params.id },
            data: { isActive: false },
        });
        res.json({ message: 'User deactivated' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to deactivate user' });
    }
});

/**
 * GET /api/admin/challenges
 */
router.get('/challenges', auth, adminRequired, async (req: Request, res: Response) => {
    try {
        const challenges = await prisma.challenge.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: { select: { solves: true } },
            },
        });
        res.json(challenges);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch challenges' });
    }
});

/**
 * POST /api/admin/challenges
 */
router.post('/challenges', auth, adminRequired, async (req: Request, res: Response) => {
    try {
        const { id, type, difficulty, title, description, flag, hints, points } = req.body;

        // Generate encryption based on type
        let encryptedMessage = '';
        let keyUsed = '';
        let publicKey = '';

        switch (type) {
            case 'aes':
                const aesKey = AESCipher.generateKey(16);
                const aesCipher = new AESCipher(aesKey);
                encryptedMessage = aesCipher.encrypt(flag);
                keyUsed = aesKey;
                break;
            case 'caesar':
                const shift = Math.floor(Math.random() * 25) + 1;
                const caesarCipher = new CaesarCipher(shift);
                encryptedMessage = caesarCipher.encrypt(flag);
                keyUsed = shift.toString();
                break;
            case 'vigenere':
                const vigKey = 'CRYPTOKEY';
                const vigCipher = new VigenereCipher(vigKey);
                encryptedMessage = vigCipher.encrypt(flag);
                keyUsed = vigKey;
                break;
            case 'xor':
                const xorKey = 'XORKEY';
                encryptedMessage = xorEncrypt(flag, Buffer.from(xorKey, 'utf-8'));
                keyUsed = xorKey;
                break;
            case 'hash':
                encryptedMessage = hashSHA256(flag);
                keyUsed = 'SHA256';
                break;
            default:
                encryptedMessage = flag;
        }

        const challenge = await prisma.challenge.create({
            data: {
                id,
                type,
                difficulty,
                title,
                description,
                flag,
                encryptedMessage,
                keyUsed,
                publicKey,
                hints: hints || [],
                points: points || 100,
            },
        });

        res.status(201).json(challenge);
    } catch (error) {
        console.error('Create challenge error:', error);
        res.status(500).json({ error: 'Failed to create challenge' });
    }
});

/**
 * PUT /api/admin/challenges/:id
 */
router.put('/challenges/:id', auth, adminRequired, async (req: Request, res: Response) => {
    try {
        const { title, description, difficulty, points, isActive } = req.body;

        await prisma.challenge.update({
            where: { id: req.params.id },
            data: {
                ...(title && { title }),
                ...(description && { description }),
                ...(difficulty && { difficulty }),
                ...(points && { points }),
                ...(isActive !== undefined && { isActive }),
            },
        });

        res.json({ message: 'Challenge updated' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update challenge' });
    }
});

/**
 * DELETE /api/admin/challenges/:id
 */
router.delete('/challenges/:id', auth, adminRequired, async (req: Request, res: Response) => {
    try {
        await prisma.challenge.update({
            where: { id: req.params.id },
            data: { isActive: false },
        });
        res.json({ message: 'Challenge disabled' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to disable challenge' });
    }
});

/**
 * GET /api/admin/orders
 */
router.get('/orders', auth, adminRequired, async (req: Request, res: Response) => {
    try {
        const orders = await prisma.order.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                product: true,
                buyer: { include: { user: { select: { username: true } } } },
                payment: true,
            },
        });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

/**
 * PUT /api/admin/orders/:id/status
 */
router.put('/orders/:id/status', auth, adminRequired, async (req: Request, res: Response) => {
    try {
        const { status } = req.body;

        await prisma.order.update({
            where: { id: parseInt(req.params.id) },
            data: {
                deliveryStatus: status,
                ...(status === 'DELIVERED' && { deliveredAt: new Date() }),
            },
        });

        res.json({ message: 'Order status updated' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update order' });
    }
});

export default router;

