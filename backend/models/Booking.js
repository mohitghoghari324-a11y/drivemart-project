const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    carId: {
        type: String,
        required: true
    },
    carName: {
        type: String,
        required: true
    },
    userName: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    bookingDateTime: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Confirmed', 'Cancelled'],
        default: 'Confirmed'
    }
}, { timestamps: true });

// Same car cannot have two active bookings
// for the exact same date and time.
BookingSchema.index(
    {
        carId: 1,
        bookingDateTime: 1
    },
    {
        unique: true,
        partialFilterExpression: {
            status: 'Confirmed'
        }
    }
);

module.exports = mongoose.model('Booking', BookingSchema);