import mongoose, { Schema, Document } from 'mongoose';

export interface IAdminLegacy extends Document {
    s_admin_name: string;
    password: string;
}

const adminLegacySchema = new Schema<IAdminLegacy>({
    s_admin_name: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    }
}, { collection: 'super_admin' }); // explicitly set collection name

const AdminLegacy = mongoose.model<IAdminLegacy>('AdminLegacy', adminLegacySchema);
export default AdminLegacy;
