import mongoose, { Schema } from 'mongoose';
const adminLegacySchema = new Schema({
    s_admin_name: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    }
}, { collection: 'super_admin' }); // explicitly set collection name
const AdminLegacy = mongoose.model('AdminLegacy', adminLegacySchema);
export default AdminLegacy;
