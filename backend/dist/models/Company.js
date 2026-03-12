import mongoose, { Schema } from 'mongoose';
const companySchema = new Schema({
    companyName: {
        type: String,
        required: true,
        unique: true,
    },
    location: {
        type: String,
        required: true,
    },
    branches: [{
            type: String,
        }],
    officialEmail: {
        type: String,
        required: true,
        unique: true,
    },
    phone: {
        type: String,
        required: true,
    },
    registrationNumber: {
        type: String,
        required: true,
        unique: true,
    },
    documents: [{
            documentName: String,
            documentUrl: String,
            uploadedAt: {
                type: Date,
                default: Date.now,
            },
        }],
    status: {
        type: String,
        enum: ['applied', 'pending', 'approved', 'rejected'],
        default: 'applied',
    },
    isTrusted: {
        type: Boolean,
        default: false,
    },
    overallRating: {
        type: Number,
        default: 0,
    },
    serviceRatings: [{
            serviceName: String,
            averageRating: {
                type: Number,
                default: 0,
            },
        }],
    complaintCount: {
        type: Number,
        default: 0,
    },
    adminId: {
        type: Schema.Types.ObjectId,
        ref: 'Admin',
        default: null,
    },
}, { timestamps: true });
const Company = mongoose.model('Company', companySchema);
export default Company;
