import express, { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Admin, { IAdmin } from '../models/Admin.js';
import Company from '../models/Company.js';
import SuperAdmin from '../models/SuperAdmin.js';
import AgentApplication from '../models/AgentApplication.js';
import Feedback from '../models/Feedback.js';
import Complaint from '../models/Complaint.js';
import Rating from '../models/Rating.js';
import { sendCompanyRemovalEmail, sendCompanyWarningEmail, sendFeedbackReplyEmail, sendEmail } from '../utils/email.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_cleanmate';

type AuthRequest = Request & {
    adminId?: string;
    adminType?: string;
}

// Middleware to verify admin token
const verifyAdminToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        res.status(401).json({ success: false, message: 'No token provided' });
        return;
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        req.adminId = decoded.id;
        req.adminType = decoded.adminType;
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
};

// @route   POST /api/admin/login
// @desc    Login for admin (super admin or company admin)
router.post('/login', async (req: Request, res: Response): Promise<void> => {
    try {
        const { username, password } = req.body;

        // 1. Try checking the custom super_admin collection first
        const superAdmin = await SuperAdmin.findOne({ s_admin_name: username });
        if (superAdmin) {
            // Check plain text password for custom super admin
            if (superAdmin.password !== password) {
                res.status(400).json({ success: false, message: 'Invalid password' });
                return;
            }

            // Generate token
            const token = jwt.sign(
                { id: superAdmin._id, adminType: 'superadmin' },
                JWT_SECRET,
                { expiresIn: '30d' }
            );

            res.status(200).json({
                success: true,
                message: 'Login successful',
                token,
                admin: {
                    id: superAdmin._id,
                    username: superAdmin.s_admin_name,
                    email: '', // custom super admin might not have email
                    adminType: 'superadmin',
                    companyId: null,
                }
            });
            return;
        }

        // 2. Fallback to checking the standard Admin collection
        const admin = await Admin.findOne({ username });
        if (!admin) {
            res.status(400).json({ success: false, message: 'Admin not found' });
            return;
        }

        // Check password
        const passwordStr = String(admin.password);
        const isMatch = await bcrypt.compare(password, passwordStr);
        if (!isMatch) {
            res.status(400).json({ success: false, message: 'Invalid password' });
            return;
        }

        // Generate token
        const token = jwt.sign(
            { id: admin._id, adminType: admin.adminType },
            JWT_SECRET,
            { expiresIn: '30d' }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            admin: {
                id: admin._id,
                username: admin.username,
                email: admin.email,
                adminType: admin.adminType,
                companyId: admin.companyId,
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard data (counts of new applications, feedbacks, complaints)
router.get('/dashboard', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        let admin: any = await Admin.findById(req.adminId);

        // If not found in Admin collection but token says superadmin, check SuperAdmin collection
        if (!admin && req.adminType === 'superadmin') {
            admin = await SuperAdmin.findById(req.adminId);
            // Attach adminType to dummy align with logic below
            if (admin) admin.adminType = 'superadmin';
        }

        if (!admin) {
            res.status(404).json({ success: false, message: 'Admin not found' });
            return;
        }

        let dashboardData: any = {};

        if (req.adminType === 'superadmin' || String(admin.adminType) === 'superadmin') {
            // Super admin dashboard
            const newApplications = await AgentApplication.countDocuments({ status: 'pending' as any });
            const newFeedbacks = await Feedback.countDocuments({ status: 'new' as any });
            const newComplaints = await Complaint.countDocuments({ status: 'new' as any });
            const unverifiedRatings = await Rating.countDocuments({ isVerified: false as any });
            const pendingCompanies = await Company.countDocuments({ status: 'pending' as any });

            dashboardData = {
                adminType: 'superadmin',
                newApplications,
                newFeedbacks,
                newComplaints,
                unverifiedRatings,
                pendingCompanies,
            };
        } else {
            // Company admin dashboard
            const company = await Company.findOne({ adminId: admin._id } as any);
            if (!company) {
                res.status(404).json({ success: false, message: 'Company not found' });
                return;
            }

            dashboardData = {
                adminType: 'companyadmin',
                companyId: company._id,
                companyName: company.companyName,
                totalBookings: 0, // Will be implemented later
            };
        }

        res.status(200).json({ success: true, data: dashboardData });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/agent-applications
// @desc    Get all agent applications (Super Admin only)
router.get('/agent-applications', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const statusParam = req.query.status || 'pending';
        let filter: any = {};
        if (statusParam !== 'all') {
            filter.status = statusParam;
        }

        const applications = await AgentApplication.find(filter).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: applications });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/agent-applications/:id
// @desc    Get single agent application details
router.get('/agent-applications/:id', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const application = await AgentApplication.findById(req.params.id);
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }

        res.status(200).json({ success: true, data: application });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/admin/agent-applications/:id/approve
// @desc    Approve agent application and create company admin
router.post('/agent-applications/:id/approve', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const application = await AgentApplication.findById(req.params.id);
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }

        // Generate admin credentials
        const companyNameStr = String(application.companyName);
        const adminUsername = `admin_${companyNameStr.toLowerCase().replace(/\s+/g, '_')}_${Date.now()} `;
        const adminPassword = Math.random().toString(36).substring(2, 15);

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(adminPassword, salt);

        // Create company admin
        const newAdmin = await Admin.create({
            username: adminUsername,
            password: hashedPassword,
            email: application.officialEmail,
            adminType: 'companyadmin',
            isActive: true,
        });

        // Create company record
        const newCompany = await Company.create({
            companyName: application.companyName,
            location: application.location,
            branches: application.branches || [],
            officialEmail: application.officialEmail,
            phone: String(application.phone) || '',
            registrationNumber: application.registrationNumber,
            documents: application.documents || [],
            status: 'approved',
            adminId: newAdmin._id,
        });

        // Update admin with company reference
        if (newAdmin._id) {
            await Admin.findByIdAndUpdate(newAdmin._id, { companyId: newCompany._id });
        }

        // Update application
        application.status = 'approved';
        application.adminUsername = adminUsername;
        application.adminPassword = adminPassword;
        application.verifiedBy = req.adminId ? new mongoose.Types.ObjectId(req.adminId) : undefined;
        await application.save();

        // Send email to company with admin credentials
        const emailSent = await sendEmail({
            to: application.officialEmail,
            subject: 'CleanMate Company Approved - Your Admin Credentials',
            text: `Congratulations! Your company "${application.companyName}" has been approved on CleanMate.\n\nHere are your Company Admin login credentials:\nUsername: ${adminUsername}\nPassword: ${adminPassword}\n\nPlease log in to start managing your profile and accepting bookings!`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                    <h2 style="color: #4CAF50;">Welcome to CleanMate! 🧹</h2>
                    <p>Congratulations! Your company <strong>${application.companyName}</strong> has been officially approved.</p>
                    <p>You can now log in to the portal as a Company Admin to manage your profile, view agents, and accept bookings.</p>
                    
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Your Admin Login Credentials:</h3>
                        <p><strong>Username:</strong> ${adminUsername}</p>
                        <p><strong>Password:</strong> ${adminPassword}</p>
                    </div>
                    
                    <p><em>For security, we recommend keeping this information safe and not sharing it with unauthorized personnel.</em></p>
                    <p>Best regards,<br>The CleanMate Super Admin Team</p>
                </div>
            `
        });

        if (!emailSent) {
            console.warn(`Failed to send approval email to ${application.officialEmail} `);
        }

        res.status(200).json({
            success: true,
            message: 'Application approved',
            data: {
                adminUsername,
                adminPassword,
                email: application.officialEmail,
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/admin/agent-applications/:id/reject
// @desc    Reject agent application
router.post('/agent-applications/:id/reject', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const { reason } = req.body;
        const application = await AgentApplication.findById(req.params.id);
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }

        application.status = 'rejected';
        application.verifiedBy = req.adminId ? new mongoose.Types.ObjectId(req.adminId) : undefined;
        await application.save();

        // TODO: Send rejection email to company

        res.status(200).json({ success: true, message: 'Application rejected' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/companies
// @desc    Get all companies with filter
router.get('/companies', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const statusParam = req.query.status || 'all';
        let filter: any = {};
        if (statusParam !== 'all') {
            filter.status = statusParam;
        }

        const companies = await Company.find(filter).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: companies });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/companies/:id
// @desc    Get company details
router.get('/companies/:id', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const company = await Company.findById(req.params.id).populate('adminId');
        if (!company) {
            res.status(404).json({ success: false, message: 'Company not found' });
            return;
        }

        // Get company statistics
        const complaintCount = await Complaint.countDocuments({ companyId: company._id } as any);
        const averageRating = await Rating.aggregate([
            { $match: { companyId: company._id as any } },
            { $group: { _id: null, avgRating: { $avg: '$ratingValue' } } },
        ]);

        const companyData = {
            ...company.toObject(),
            complaintCount,
            averageRating: averageRating[0]?.avgRating || 0,
        };

        res.status(200).json({ success: true, data: companyData });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/admin/companies/:id/remove
// @desc    Remove company from Cleanmate
router.post('/companies/:id/remove', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const { reason } = req.body;
        const company = await Company.findByIdAndUpdate(req.params.id, { status: 'rejected' }, { new: true });
        if (!company) {
            res.status(404).json({ success: false, message: 'Company not found' });
            return;
        }

        // Send removal email to company with reason
        if (company.officialEmail) {
            await sendCompanyRemovalEmail(String(company.officialEmail), String(company.companyName), reason);
        }

        res.status(200).json({ success: true, message: 'Company removed from Cleanmate', data: company });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/admin/companies/:id/review
// @desc    Send warning to company
router.post('/companies/:id/review', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const { warningMessage } = req.body;
        const company = await Company.findById(req.params.id);
        if (!company) {
            res.status(404).json({ success: false, message: 'Company not found' });
            return;
        }

        // Send warning email to company
        if (company.officialEmail) {
            await sendCompanyWarningEmail(String(company.officialEmail), String(company.companyName));
        }

        res.status(200).json({ success: true, message: 'Warning sent to company' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/admin/companies/:id/trust
// @desc    Mark company as trusted
router.post('/companies/:id/trust', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const company = await Company.findByIdAndUpdate(
            req.params.id,
            { isTrusted: true },
            { new: true }
        );
        if (!company) {
            res.status(404).json({ success: false, message: 'Company not found' });
            return;
        }

        res.status(200).json({ success: true, message: 'Company marked as trusted', data: company });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/ratings
// @desc    Get all ratings with filters
router.get('/ratings', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        let filter: any = { isVerified: false };
        if (req.query.companyId) {
            filter.companyId = req.query.companyId;
        }
        if (req.query.serviceId) {
            filter.serviceId = req.query.serviceId;
        }

        const ratings = await Rating.find(filter).populate('customerId companyId serviceId').sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: ratings });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/admin/ratings/:id/verify
// @desc    Verify a rating
router.post('/ratings/:id/verify', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const rating = await Rating.findByIdAndUpdate(
            req.params.id,
            { isVerified: true, verifiedBy: req.adminId },
            { new: true }
        );
        if (!rating) {
            res.status(404).json({ success: false, message: 'Rating not found' });
            return;
        }

        res.status(200).json({ success: true, message: 'Rating verified', data: rating });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/feedbacks
// @desc    Get all feedbacks
router.get('/feedbacks', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const feedbacks = await Feedback.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: feedbacks });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/feedbacks/:id
// @desc    Get single feedback
router.get('/feedbacks/:id', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const feedback = await Feedback.findById(req.params.id);
        if (!feedback) {
            res.status(404).json({ success: false, message: 'Feedback not found' });
            return;
        }

        res.status(200).json({ success: true, data: feedback });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/admin/feedbacks/:id/reply
// @desc    Send reply to feedback
router.post('/feedbacks/:id/reply', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { reply } = req.body;
        const feedback = await Feedback.findByIdAndUpdate(
            req.params.id,
            { reply, status: 'replied', repliedAt: new Date() },
            { new: true }
        );
        if (!feedback) {
            res.status(404).json({ success: false, message: 'Feedback not found' });
            return;
        }

        // Send reply email to feedback sender
        if (feedback.email) {
            await sendFeedbackReplyEmail(String(feedback.email), reply);
        }

        res.status(200).json({ success: true, message: 'Reply sent', data: feedback });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/complaints
// @desc    Get all complaints
router.get('/complaints', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const complaints = await Complaint.find().populate('companyId').sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: complaints });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/complaints/:id
// @desc    Get single complaint
router.get('/complaints/:id', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const complaint = await Complaint.findById(req.params.id).populate('companyId');
        if (!complaint) {
            res.status(404).json({ success: false, message: 'Complaint not found' });
            return;
        }

        res.status(200).json({ success: true, data: complaint });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/admin/complaints/:id/review
// @desc    Review and resolve complaint
router.post('/complaints/:id/review', verifyAdminToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (req.adminType !== 'superadmin') {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const { remarks, status } = req.body;
        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            { status, adminRemarks: remarks },
            { new: true }
        );
        if (!complaint) {
            res.status(404).json({ success: false, message: 'Complaint not found' });
            return;
        }

        res.status(200).json({ success: true, message: 'Complaint reviewed', data: complaint });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

export default router;
