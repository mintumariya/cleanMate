import mongoose, { Schema, Document } from 'mongoose';

export interface IRating extends Document {
    customerId: mongoose.Types.ObjectId;
    companyId: mongoose.Types.ObjectId;
    serviceId: mongoose.Types.ObjectId;
    ratingValue: number;
    reviewText?: string;
    isVerified: boolean;
    verifiedBy?: mongoose.Types.ObjectId | null;
    createdAt: Date;
    updatedAt: Date;
}

const ratingSchema = new Schema<IRating>({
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

const Rating = mongoose.model<IRating>('Rating', ratingSchema);
export default Rating;
