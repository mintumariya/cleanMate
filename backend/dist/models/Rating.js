import mongoose, { Schema } from 'mongoose';
const ratingSchema = new Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
    },
    serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: true,
    },
    ratingValue: {
        type: Number,
        min: 1,
        max: 5,
        required: true,
    },
    reviewText: {
        type: String,
        default: '',
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    verifiedBy: {
        type: Schema.Types.ObjectId,
        ref: 'Admin',
        default: null,
    },
}, { timestamps: true });
const Rating = mongoose.model('Rating', ratingSchema);
export default Rating;
