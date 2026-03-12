import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    service_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: true,
    },
    status: {
        type: String,
        enum: ['Scheduled', 'Completed', 'Cancelled'],
        default: 'Scheduled',
    },
    date: {
        type: Date,
        required: true,
        default: Date.now,
    },
}, { timestamps: true });

export default mongoose.model('Booking', bookingSchema);
