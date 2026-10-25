
const mongoose = require('mongoose');

const CarSchema = new mongoose.Schema({
    carId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        default: 0
    },
    image: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Available', 'Sold', 'Sold Out'],
        default: 'Available'
    },
    purchasedBy: {
        type: String,
        default: null
    },
    purchasedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

module.exports = mongoose.model('Car', CarSchema);
