import mongoose, { Schema, Document } from 'mongoose';

export interface ISuperAdmin extends Document {
    s_admin_name: string;
    password: string;
}

const superAdminSchema = new Schema<ISuperAdmin>({
    s_admin_name: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    }
}, { collection: 'super_admin' }); // explicitly set collection name

const SuperAdmin = mongoose.model<ISuperAdmin>('SuperAdmin', superAdminSchema);
export default SuperAdmin;
