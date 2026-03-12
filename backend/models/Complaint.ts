import mongoose, { Schema, Document } from 'mongoose';

export interface IComplaint extends Document {
    complaintSubject: string;
    complaintMessage: string;
    complaintType: 'Service Issue' | 'Behavior' | 'Billing' | 'Other';
    nameOfComplainer: string;
    emailOfComplainer: string;
    companyId?: mongoose.Types.ObjectId | null;
    status: 'new' | 'reviewed' | 'resolved' | 'rejected';
    severity: 'low' | 'medium' | 'high';
    adminRemarks?: string | null;
    createdAt: Date;
    updatedAt: Date;
}

const complaintSchema = new Schema<IComplaint>({
    complaintSubject: {
        type: String,
        required: true,
    },
    complaintMessage: {
        type: String,
        required: true,
    },
    complaintType: {
        type: String,
        enum: ['Service Issue', 'Behavior', 'Billing', 'Other'],
        required: true,
    },
    nameOfComplainer: {
        type: String,
        required: true,
    },
    emailOfComplainer: {
        type: String,
        required: true,
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
    },
    status: {
        type: String,
        enum: ['new', 'reviewed', 'resolved', 'rejected'],
        default: 'new',
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium',
    },
    adminRemarks: {
        type: String,
        default: null,
    },
}, { timestamps: true });

const Complaint = mongoose.model<IComplaint>('Complaint', complaintSchema);
export default Complaint;
