import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['owner', 'admin', 'cristalero'],
        default: 'cristalero'
    },
    fullName: { type: String, default: '' },
    phone: { type: String, default: '' },
    active: { type: Boolean, default: true },
    tenantId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Tenant', 
        required: true 
    },
    createdAt: { type: Date, default: Date.now },
    isDeleted: { type: Boolean, default: false }
});

export default mongoose.models.User || mongoose.model('User', userSchema);
