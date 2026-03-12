import express from 'express';
import Service from '../models/Service.js';

const router = express.Router();

// @route   GET /api/services
// @desc    Get all active services
router.get('/', async (req, res) => {
    try {
        const services = await Service.find({});

        // Seed db if empty for demo purposes
        if (services.length === 0) {
            const initialServices = [
                { category: 'House Cleaning', name: 'Standard House Cleaning', price: 50 },
                { category: 'House Cleaning', name: 'Deep Clean', price: 100 },
                { category: 'House Cleaning', name: 'Sofa Cleaning', price: 40 },
                { category: 'Office Cleaning', name: 'Workspace Sanitization', price: 150 },
                { category: 'Office Cleaning', name: 'Carpet Cleaning', price: 80 },
                { category: 'Commercial Cleaning', name: 'Warehouse Sweep', price: 300 },
            ];
            await Service.insertMany(initialServices);
            return res.json(initialServices);
        }

        res.json(services);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching services' });
    }
});

export default router;
