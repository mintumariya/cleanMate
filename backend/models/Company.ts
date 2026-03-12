import mongoose, { Schema, Document } from 'mongoose';

export interface ICompany extends Document {
    companyName: string;
    location: string;
    branches: string[];
    officialEmail: string;
    phone: string;
    registrationNumber: string;
    documents: Array<{
        documentName: string;
        documentUrl: string;
        uploadedAt: Date;
    }>;
    status: 'applied' | 'pending' | 'approved' | 'rejected';
    isTrusted: boolean;
    overallRating: number;
    serviceRatings: Array<{
        serviceName: string;
        averageRating: number;
    }>;
    complaintCount: number;
    adminId?: mongoose.Types.ObjectId | null;
    createdAt: Date;
    updatedAt: Date;
}

const companySchema = new Schema<ICompany>({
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

const Company = mongoose.model<ICompany>('Company', companySchema);
export default Company;
