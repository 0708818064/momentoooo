/**
 * Authentication Routes
 */
import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import passport from 'passport';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret';

// Validation schemas
const registerSchema = z.object({
    username: z.string().min(3).max(50),
    email: z.string().email(),
    password: z.string().min(6),
});

const loginSchema = z.object({
    username: z.string(),
    password: z.string(),
});

/**
 * POST /api/auth/register
 */
router.post('/register', async (req: Request, res: Response) => {
    try {
        const { username, email, password } = registerSchema.parse(req.body);

        // Check if user exists
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [{ username }, { email }],
            },
        });

        if (existingUser) {
            return res.status(400).json({
                error: existingUser.username === username
                    ? 'Username already exists'
                    : 'Email already registered',
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Create user
        const user = await prisma.user.create({
            data: {
                username,
                email,
                passwordHash,
            },
        });

        // Generate JWT
        const token = jwt.sign(
            { userId: user.id, username: user.username },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'Registration successful',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
            },
            token,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.errors });
        }
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

/**
 * POST /api/auth/login
 */
router.post('/login', async (req: Request, res: Response) => {
    try {
        const { username, password } = loginSchema.parse(req.body);

        // Find user
        const user = await prisma.user.findUnique({
            where: { username },
        });

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check password
        const isValid = await bcrypt.compare(password, user.passwordHash);

        if (!isValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check if active
        if (!user.isActive) {
            return res.status(403).json({ error: 'Account is disabled' });
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user.id, username: user.username, isAdmin: user.isAdmin },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                isAdmin: user.isAdmin,
            },
            token,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.errors });
        }
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

/**
 * POST /api/auth/admin-login
 * Admin-only login using .env credentials
 */
router.post('/admin-login', async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body;

        const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
        const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
        const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@momento.com';

        // Check credentials against env
        if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
            return res.status(401).json({ error: 'Invalid admin credentials' });
        }

        // Find or create admin user
        let adminUser = await prisma.user.findUnique({
            where: { username: ADMIN_USERNAME },
        });

        if (!adminUser) {
            // Create admin user
            const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
            adminUser = await prisma.user.create({
                data: {
                    username: ADMIN_USERNAME,
                    email: ADMIN_EMAIL,
                    passwordHash,
                    isAdmin: true,
                    isActive: true,
                },
            });
        } else if (!adminUser.isAdmin) {
            // Ensure user is admin
            await prisma.user.update({
                where: { id: adminUser.id },
                data: { isAdmin: true },
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: adminUser.id, username: adminUser.username, isAdmin: true },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Admin login successful',
            user: {
                id: adminUser.id,
                username: adminUser.username,
                email: adminUser.email,
                isAdmin: true,
            },
            token,
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ error: 'Admin login failed' });
    }
});

/**
 * GET /api/auth/me
 */
router.get('/me', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response) => {
    try {
        const user = req.user as any;

        const fullUser = await prisma.user.findUnique({
            where: { id: user.userId },
            include: {
                buyer: true,
                seller: true,
            },
        });

        if (!fullUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            id: fullUser.id,
            username: fullUser.username,
            email: fullUser.email,
            isAdmin: fullUser.isAdmin,
            buyer: fullUser.buyer,
            seller: fullUser.seller,
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to get user' });
    }
});

/**
 * POST /api/auth/logout
 */
router.post('/logout', (req: Request, res: Response) => {
    // With JWT, logout is handled client-side by removing the token
    res.json({ message: 'Logged out successfully' });
});

/**
 * PUT /api/auth/update-profile
 */
router.put('/update-profile', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response) => {
    try {
        const user = req.user as any;
        const { username } = req.body;

        if (!username || username.length < 3) {
            return res.status(400).json({ error: 'Username must be at least 3 characters' });
        }

        // Check if username is taken
        const existingUser = await prisma.user.findFirst({
            where: {
                username,
                NOT: { id: user.userId },
            },
        });

        if (existingUser) {
            return res.status(400).json({ error: 'Username already taken' });
        }

        // Update username
        await prisma.user.update({
            where: { id: user.userId },
            data: { username },
        });

        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

/**
 * PUT /api/auth/change-password
 */
router.put('/change-password', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response) => {
    try {
        const user = req.user as any;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Both passwords are required' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ error: 'New password must be at least 6 characters' });
        }

        // Get full user
        const fullUser = await prisma.user.findUnique({
            where: { id: user.userId },
        });

        if (!fullUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Verify current password
        const isValid = await bcrypt.compare(currentPassword, fullUser.passwordHash);
        if (!isValid) {
            return res.status(401).json({ error: 'Current password is incorrect' });
        }

        // Hash and update new password
        const newPasswordHash = await bcrypt.hash(newPassword, 12);
        await prisma.user.update({
            where: { id: user.userId },
            data: { passwordHash: newPasswordHash },
        });

        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
});

export default router;

