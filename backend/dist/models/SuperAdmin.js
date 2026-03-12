import mongoose, { Schema } from 'mongoose';
const superAdminSchema = new Schema({
    s_admin_name: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    }
}, { collection: 'super_admin' }); // explicitly set collection name
const SuperAdmin = mongoose.model('SuperAdmin', superAdminSchema);
export default SuperAdmin;
