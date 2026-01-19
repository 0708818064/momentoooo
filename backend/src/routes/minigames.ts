/**
 * Minigames Routes
 * Handles minigame progress and key part revelation
 */
import { Router, Request, Response } from 'express';
import passport from 'passport';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

const auth = passport.authenticate('jwt', { session: false });

// Valid game types
const GAME_TYPES = ['dice', 'quiz', 'memory', 'scramble'];

/**
 * Split a key into 4 parts for minigames
 */
function splitKeyIntoParts(key: string): string[] {
    if (!key) return ['????', '????', '????', '????'];

    const partLength = Math.ceil(key.length / 4);
    const parts: string[] = [];

    for (let i = 0; i < 4; i++) {
        const start = i * partLength;
        const end = start + partLength;
        parts.push(key.slice(start, end) || '????');
    }

    return parts;
}

/**
 * GET /api/minigames/:challengeId/progress
 * Get user's progress for all minigames on a challenge
 */
router.get('/:challengeId/progress', auth, async (req: Request, res: Response) => {
    try {
        const user = req.user as any;
        const { challengeId } = req.params;

        // Get challenge to verify it exists
        const challenge = await prisma.challenge.findUnique({
            where: { id: challengeId },
        });

        if (!challenge) {
            return res.status(404).json({ error: 'Challenge not found' });
        }

        // Get all minigame progress for this user and challenge
        const progress = await prisma.minigameProgress.findMany({
            where: {
                challengeId,
                userId: user.userId,
            },
        });

        // Build progress map
        const progressMap: Record<string, { completed: boolean; keyPart?: string }> = {};

        for (const gameType of GAME_TYPES) {
            const gameProgress = progress.find(p => p.gameType === gameType);
            progressMap[gameType] = {
                completed: gameProgress?.completed || false,
                keyPart: gameProgress?.keyPart || undefined,
            };
        }

        // Check if all games are complete
        const allComplete = GAME_TYPES.every(type => progressMap[type]?.completed);

        // Build full key if all complete
        let fullKey: string | undefined;
        if (allComplete && challenge.keyUsed) {
            fullKey = challenge.keyUsed;
        }

        res.json({
            challengeId,
            progress: progressMap,
            allComplete,
            fullKey,
            totalGames: GAME_TYPES.length,
            completedGames: progress.filter(p => p.completed).length,
        });
    } catch (error) {
        console.error('Get minigame progress error:', error);
        res.status(500).json({ error: 'Failed to get progress' });
    }
});

/**
 * POST /api/minigames/:challengeId/:gameType/complete
 * Mark a minigame as complete and return the key part
 */
router.post('/:challengeId/:gameType/complete', auth, async (req: Request, res: Response) => {
    try {
        const user = req.user as any;
        const { challengeId, gameType } = req.params;

        // Validate game type
        if (!GAME_TYPES.includes(gameType)) {
            return res.status(400).json({ error: 'Invalid game type' });
        }

        // Get challenge
        const challenge = await prisma.challenge.findUnique({
            where: { id: challengeId },
        });

        if (!challenge) {
            return res.status(404).json({ error: 'Challenge not found' });
        }

        // Get the key part for this game type
        const keyParts = splitKeyIntoParts(challenge.keyUsed || '');
        const gameIndex = GAME_TYPES.indexOf(gameType);
        const keyPart = keyParts[gameIndex];

        // Upsert minigame progress
        const progress = await prisma.minigameProgress.upsert({
            where: {
                challengeId_userId_gameType: {
                    challengeId,
                    userId: user.userId,
                    gameType,
                },
            },
            create: {
                challengeId,
                userId: user.userId,
                gameType,
                completed: true,
                keyPart,
                completedAt: new Date(),
            },
            update: {
                completed: true,
                keyPart,
                completedAt: new Date(),
            },
        });

        // Check if all games are now complete
        const allProgress = await prisma.minigameProgress.findMany({
            where: {
                challengeId,
                userId: user.userId,
                completed: true,
            },
        });

        const allComplete = allProgress.length >= GAME_TYPES.length;

        res.json({
            success: true,
            gameType,
            keyPart,
            completed: true,
            allComplete,
            fullKey: allComplete ? challenge.keyUsed : undefined,
        });
    } catch (error) {
        console.error('Complete minigame error:', error);
        res.status(500).json({ error: 'Failed to complete minigame' });
    }
});

/**
 * DELETE /api/minigames/:challengeId/reset
 * Reset all minigame progress for a challenge (for testing)
 */
router.delete('/:challengeId/reset', auth, async (req: Request, res: Response) => {
    try {
        const user = req.user as any;
        const { challengeId } = req.params;

        await prisma.minigameProgress.deleteMany({
            where: {
                challengeId,
                userId: user.userId,
            },
        });

        res.json({ success: true, message: 'Progress reset' });
    } catch (error) {
        console.error('Reset minigame progress error:', error);
        res.status(500).json({ error: 'Failed to reset progress' });
    }
});

export default router;
