import mongoose, { Schema } from 'mongoose';
const agentApplicationSchema = new Schema({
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
const AgentApplication = mongoose.model('AgentApplication', agentApplicationSchema);
export default AgentApplication;
