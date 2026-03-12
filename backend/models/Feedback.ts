import mongoose, { Schema, Document } from 'mongoose';

export interface IFeedback extends Document {
    name?: string;
    email?: string;
    type: 'Bug' | 'Feature Request' | 'UX Improvement' | 'Other';
    message: string;
    status?: 'new' | 'reviewed' | 'replied';
    reply?: string | null;
    repliedAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const feedbackSchema = new Schema<IFeedback>({
    name: {
        type: String,
        required: false,
    },
    email: {
        type: String,
        required: false,
    },
    type: {
        type: String,
        enum: ['Bug', 'Feature Request', 'UX Improvement', 'Other'],
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['new', 'reviewed', 'replied'],
        default: 'new',
    },
    reply: {
        type: String,
        default: null,
    },
    repliedAt: {
        type: Date,
        default: null,
    },
}, { timestamps: true });

const Feedback = mongoose.model<IFeedback>('Feedback', feedbackSchema);
export default Feedback;
