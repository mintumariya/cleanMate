import express from 'express';
import Booking from '../models/Booking.js';
const router = express.Router();
// mock middleware to quickly verify userId exists in request
const verifyUser = (req, res, next) => {
    const userId = req.headers['user-id'] || req.body.user_id;
    if (!userId) {
        return res.status(401).json({ message: 'Not authorized, no user ID' });
    }
    req.userId = userId;
    next();
};
// @route   POST /api/bookings
// @desc    Create a new booking
router.post('/', verifyUser, async (req, res) => {
    try {
        const { service_id } = req.body;
        const booking = await Booking.create({
            user_id: req.userId,
            service_id,
            status: 'Scheduled',
        });
        res.status(201).json({ success: true, booking });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error booking service' });
    }
});
// @route   GET /api/bookings/:userId
// @desc    Get all bookings for a user
router.get('/:userId', async (req, res) => {
    try {
        // Populate the service details to get name and price
        const bookings = await Booking.find({ user_id: req.params.userId })
            .populate('service_id', 'name price category')
            .sort({ date: -1 });
        res.json(bookings);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching bookings' });
    }
});
export default router;
