import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_cleanmate';

// Generate JWT token
const generateToken = (id: string | mongoose.Types.ObjectId) => {
    return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// @route   POST /api/auth/register
// @desc    Register a new user
router.post('/register', async (req: express.Request, res: express.Response): Promise<any> => {
    try {
        const { name, email, phone, password, location, role } = req.body;

        // Check if user name exists
        const userExists = await User.findOne({ name });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'You already registered.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const user = await User.create({
            name,
            email,
            phone,
            password: hashedPassword,
            location,
            role: role || 'customer',
        });

        if (user) {
            res.status(201).json({
                success: true,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    location: user.location,
                    token: generateToken(user._id),
                }
            });
        } else {
            res.status(400).json({ success: false, message: 'Invalid user data' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/auth/login
// @desc    Authenticate a user
router.post('/login', async (req: express.Request, res: express.Response): Promise<any> => {
    try {
        const { role, identifier, password, isPhone } = req.body;

        // Build query based on whether identifying by phone or name
        const query: any = {};
        if (isPhone) {
            query.phone = identifier;
        } else {
            query.name = identifier;
        }

        const user = await User.findOne(query);

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials.' });
        }

        if (user.role !== role) {
            return res.status(403).json({
                success: false,
                message: `Access denied. You are registered as a ${user.role}, but tried to login as ${role}.`
            });
        }

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                location: user.location,
                token: generateToken(user._id),
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

export default router;
