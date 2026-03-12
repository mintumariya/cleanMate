import mongoose, { Schema, Document } from 'mongoose';

export interface IAdmin extends Document {
    username: string;
    password: string;
    email: string;
    adminType: 'superadmin' | 'companyadmin';
    companyId?: mongoose.Types.ObjectId | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const adminSchema = new Schema<IAdmin>({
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

const Admin = mongoose.model<IAdmin>('Admin', adminSchema);
export default Admin;
