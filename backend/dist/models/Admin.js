import mongoose, { Schema } from 'mongoose';
const adminSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    adminType: {
        type: String,
        enum: ['superadmin', 'companyadmin'],
        default: 'companyadmin',
    },
    companyId: {
        type: Schema.Types.ObjectId,
        ref: 'Company',
        default: null,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, { timestamps: true });
const Admin = mongoose.model('Admin', adminSchema);
export default Admin;
