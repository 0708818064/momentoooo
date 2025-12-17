/**
 * Challenge Routes - Stub
 * TODO: Implement challenge CRUD and solving logic
 */
import { Router, Request, Response } from 'express';
import passport from 'passport';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Auth middleware
const auth = passport.authenticate('jwt', { session: false });

/**
 * GET /api/challenges
 * List all active challenges
 */
router.get('/', auth, async (req: Request, res: Response) => {
    try {
        const challenges = await prisma.challenge.findMany({
            where: { isActive: true },
            select: {
                id: true,
                type: true,
                difficulty: true,
                title: true,
                description: true,
                points: true,
            },
        });
        res.json(challenges);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch challenges' });
    }
});

/**
 * GET /api/challenges/:id
 * Get challenge details
 */
router.get('/:id', auth, async (req: Request, res: Response) => {
    try {
        const challenge = await prisma.challenge.findUnique({
            where: { id: req.params.id },
        });

        if (!challenge) {
            return res.status(404).json({ error: 'Challenge not found' });
        }

        res.json({
            id: challenge.id,
            type: challenge.type,
            difficulty: challenge.difficulty,
            title: challenge.title,
            description: challenge.description,
            encryptedMessage: challenge.encryptedMessage,
            hints: challenge.hints,
            points: challenge.points,
            publicKey: challenge.publicKey,
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch challenge' });
    }
});

/**
 * POST /api/challenges/:id/submit
 * Submit a flag attempt
 */
router.post('/:id/submit', auth, async (req: Request, res: Response) => {
    try {
        const { flag } = req.body;
        const user = req.user as any;

        const challenge = await prisma.challenge.findUnique({
            where: { id: req.params.id },
        });

        if (!challenge) {
            return res.status(404).json({ error: 'Challenge not found' });
        }

        if (flag === challenge.flag) {
            // Record solve
            await prisma.challengeSolve.upsert({
                where: {
                    userId_challengeId: {
                        userId: user.userId,
                        challengeId: challenge.id,
                    },
                },
                create: {
                    userId: user.userId,
                    challengeId: challenge.id,
                },
                update: {},
            });

            res.json({ success: true, message: 'Correct! Challenge solved.' });
        } else {
            res.json({ success: false, message: 'Incorrect flag. Try again.' });
        }
    } catch (error) {
        console.error('Submit error:', error);
        res.status(500).json({ error: 'Submission failed' });
    }
});

export default router;
