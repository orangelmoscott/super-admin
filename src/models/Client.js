import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
    companyName: { type: String, required: true },
    encargado: String,
    nif: { type: String, required: true },
    address: String,
    phone: String,
    email: { type: String, required: true },
    serviceType: {
        type: String,
        enum: ['hogar', 'oficina', 'restaurante', 'tienda'],
        required: true
    },
    frequency: {
        type: String,
        enum: ['semanal', 'quincenal', 'mensual'],
        required: true
    },
    basePrice: { type: Number, required: true },
    active: { type: Boolean, default: true },
    
    tenantId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Tenant', 
        required: true 
    },
    isDeleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Client || mongoose.model('Client', clientSchema);
