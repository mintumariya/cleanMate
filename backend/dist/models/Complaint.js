import mongoose, { Schema } from 'mongoose';
const complaintSchema = new Schema({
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
const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;
