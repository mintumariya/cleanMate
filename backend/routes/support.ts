import express from 'express';
import Feedback from '../models/Feedback.js';
import Contact from '../models/Contact.js';
import { sendEmail } from '../utils/email.js';

const router = express.Router();

// @route   POST /api/feedbacks
// @desc    Submit user feedback
router.post('/feedback', async (req, res) => {
    try {
        const { name, email, type, message } = req.body;

        const feedback = await Feedback.create({
            name,
            email,
            type,
            message,
        });

        // Notify super admin of new feedback
        await sendEmail({
            to: 'dev-support@cleanmate.com', // Typically would fetch the super admin's email or use an env variable
            subject: `New Feedback Received: ${type}`,
            html: `<p>A new feedback has been submitted by ${name || 'Anonymous'}.</p>
             <p><strong>Message:</strong></p>
             <p>${message}</p>
            `
        });

        res.status(201).json({ success: true, feedback });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error submitting feedback' });
    }
});

// @route   POST /api/contacts
// @desc    Submit a contact form query
router.post('/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        const contact = await Contact.create({
            name,
            email,
            subject,
            message,
        });

        // Also create a Feedback entry so it appears in the Super Admin dashboard
        const feedbackMessage = `[Contact Query: ${subject}]\n\n${message}`;
        await Feedback.create({
            name,
            email,
            type: 'Other',
            message: feedbackMessage,
            status: 'new'
        });

        // Notify super admin of new contact query
        await sendEmail({
            to: 'dev-support@cleanmate.com',
            subject: `New Contact Query: ${subject}`,
            html: `<p>A new contact form query has been submitted by ${name} (${email}).</p>
             <p><strong>Message:</strong></p>
             <p>${message}</p>
            `
        });

        res.status(201).json({ success: true, contact });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error submitting contact query' });
    }
});

export default router;
