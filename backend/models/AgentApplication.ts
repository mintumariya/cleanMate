import mongoose, { Schema, Document } from 'mongoose';

export interface IAgentApplication extends Document {
    companyName: string;
    location: string;
    branches: string[];
    phone: string;
    officialEmail: string;
    registrationNumber: string;
    registrationDetails: string;
    documents: Array<{
        documentName: string;
        documentUrl: string;
        uploadedAt: Date;
    }>;
    status: 'pending' | 'approved' | 'rejected';
    verifiedBy?: mongoose.Types.ObjectId | null;
    adminUsername?: string | null;
    adminPassword?: string | null;
    createdAt: Date;
    updatedAt: Date;
}

const agentApplicationSchema = new Schema<IAgentApplication>({
    companyName: {
        type: String,
        required: true,
    },
    location: {
        type: String,
        required: true,
    },
    branches: [{
        type: String,
    }],
    phone: {
        type: String,
        required: true,
    },
    officialEmail: {
        type: String,
        required: true,
    },
    registrationNumber: {
        type: String,
        required: true,
    },
    registrationDetails: {
        type: String,
        required: true,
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
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
    },
    verifiedBy: {
        type: Schema.Types.ObjectId,
        ref: 'Admin',
        default: null,
    },
    adminUsername: {
        type: String,
        default: null,
    },
    adminPassword: {
        type: String,
        default: null,
    },
}, { timestamps: true });

const AgentApplication = mongoose.model<IAgentApplication>('AgentApplication', agentApplicationSchema);
export default AgentApplication;
