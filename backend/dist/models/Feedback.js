import mongoose, { Schema } from 'mongoose';
const feedbackSchema = new Schema({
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
const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;
