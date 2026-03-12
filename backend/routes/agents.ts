import express from 'express';
import multer from 'multer';
import AgentApplication from '../models/AgentApplication.js';

const router = express.Router();

// Set up mock multer storage strategy (in memory for this prototype)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// @route   POST /api/agents/apply
// @desc    Submit a new agent application (with files)
router.post('/apply', upload.array('documents', 3), async (req, res) => {
    try {
        const { companyName, location, officialEmail, registrationNumber, registrationDetails, phone } = req.body;

        // Create new application
        const application = await AgentApplication.create({
            companyName,
            location,
            officialEmail,
            phone,
            registrationNumber,
            registrationDetails,
            status: 'pending'
        });

        res.status(201).json({ success: true, application });
    } catch (error: any) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error submitting application', errorMsg: error.message });
    }
});

// @route   GET /api/agents/applications
// @desc    Get all pending applications (Admin only)
router.get('/applications', async (req, res) => {
    try {
        // We would normally verify Admin JWT token here
        const applications = await AgentApplication.find({ status: 'pending' }).sort({ createdAt: -1 });
        res.json(applications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching applications' });
    }
});

import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import Company from '../models/Company.js';
import { sendCompanyVerificationEmail } from '../utils/email.js';

// @route   PUT /api/agents/applications/:id
// @desc    Update application status (Admin only)
router.put('/applications/:id', async (req, res) => {
    try {
        const { status } = req.body; // 'approved' or 'rejected'

        const application = await AgentApplication.findById(req.params.id);

        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        // Prevent re-approving
        if (application.status === 'approved' && status === 'approved') {
            return res.status(400).json({ success: false, message: 'Application is already approved' });
        }

        application.status = status;

        if (status === 'approved') {
            // Generate credentials
            const rawPassword = Math.random().toString(36).slice(-8); // Generate random 8-char password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(rawPassword, salt);

            const adminUsername = `${application.companyName.replace(/\s+/g, '').toLowerCase()}_admin`;

            // Create Company Admin
            const newAdmin = await Admin.create({
                username: adminUsername,
                email: application.officialEmail,
                password: hashedPassword,
                adminType: 'companyadmin'
            });

            // Create Company
            const newCompany = await Company.create({
                companyName: application.companyName,
                location: application.location,
                branches: application.branches || [],
                officialEmail: application.officialEmail,
                phone: application.phone || 'N/A',
                registrationNumber: application.registrationNumber,
                status: 'approved',
                adminId: newAdmin._id
            });

            newAdmin.companyId = newCompany._id;
            await newAdmin.save();

            // Store assigned credentials on the application record for record-keeping
            application.adminUsername = adminUsername;

            // Send Email
            await sendCompanyVerificationEmail(application.officialEmail, adminUsername, rawPassword);
        }

        await application.save();

        res.json({ success: true, application });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error updating application' });
    }
});

export default router;
