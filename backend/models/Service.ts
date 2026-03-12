import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
    category: {
        type: String,
        required: true,
        enum: ['House Cleaning', 'Office Cleaning', 'Commercial Cleaning'],
    },
    name: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
});

export default mongoose.model('Service', serviceSchema);
