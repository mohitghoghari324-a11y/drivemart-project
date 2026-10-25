const express = require('express');
const router = express.Router();

const Booking = require('../models/Booking');

// Create Test Drive Booking
router.post('/', async (req, res) => {
    try {
        const {
            carId,
            carName,
            name,
            phone,
            dateTime
        } = req.body;

        // Validate required fields
        if (!carId || !carName || !name || !phone || !dateTime) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all booking details.'
            });
        }

        // Reject past dates
        const bookingDate = new Date(dateTime);

        if (
            Number.isNaN(bookingDate.getTime()) ||
            bookingDate.getTime() <= Date.now()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please select a future date and time.'
            });
        }

        // Save booking in MongoDB
        const booking = await Booking.create({
            carId: String(carId),
            carName,
            userName: name,
            phone,
            bookingDateTime: dateTime,
            status: 'Confirmed'
        });

        return res.status(201).json({
            success: true,
            message: 'Test drive booked successfully!',
            booking
        });

    } catch (error) {
        // Duplicate car + date + time
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'This car is already booked for that date and time. Please select another time.'
            });
        }

        console.error('Booking error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to create booking. Please try again.'
        });
    }
});

// Get all bookings
router.get('/', async (req, res) => {
    try {
        const bookings = await Booking.find()
            .sort({ createdAt: -1 });

        return res.status(200).json(bookings);

    } catch (error) {
        return res.status(500).json({
            message: 'Unable to fetch bookings.'
        });
    }
});

module.exports = router;