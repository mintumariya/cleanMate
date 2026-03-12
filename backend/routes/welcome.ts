import express from 'express';
import WelcomeContent from '../models/WelcomeContent.js';

const router = express.Router();

// @route   GET /api/welcome
// @desc    Get welcome section content
router.get('/', async (req, res) => {
    try {
        let content = await WelcomeContent.findOne();

        // Seed db if empty for demo purposes
        if (!content) {
            const initialContent = {
                title: 'Welcome to CleanMate',
                subtitle: 'The ultimate cleaning solution',
                features: [
                    { iconName: 'Sparkles', title: 'Premium Quality', description: 'We provide top-tier cleaning services using professional equipment.' },
                    { iconName: 'Shield', title: 'Trusted Professionals', description: 'All our agents are verified and highly trained experts.' },
                    { iconName: 'Clock', title: 'Flexible Scheduling', description: 'Book cleaning services at a convenient time for you.' },
                    { iconName: 'Users', title: 'Customer First', description: '24/7 support to ensure your complete satisfaction.' }
                ]
            };
            content = await WelcomeContent.create(initialContent);
        }

        res.json(content);
    } catch (error) {
        console.error('Error fetching welcome content:', error);
        res.status(500).json({ message: 'Server error fetching welcome content' });
    }
});

export default router;
