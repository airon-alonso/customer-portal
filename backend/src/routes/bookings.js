const express = require('express');
const { db } = require('../database');
const { authMiddleware } = require('../middleware/auth');
const { createServiceM8Client } = require('../services/servicem8');

const router = express.Router();

// Get all bookings for authenticated customer
router.get('/', authMiddleware, async (req, res) => {
  try {
    const customerId = req.customer.id;

    // Get bookings from local database
    const bookings = db.findBookingsByCustomerId(customerId);

    // Optionally try to fetch from ServiceM8 if configured
    const servicem8 = createServiceM8Client();
    let servicem8Bookings = [];

    if (servicem8) {
      const result = await servicem8.getJobsByCustomerEmail(req.customer.email);
      if (result.success && result.data.length > 0) {
        servicem8Bookings = result.data.map(job => ({
          id: job.uuid,
          job_number: job.generated_job_id || job.uuid.substring(0, 8),
          status: job.status,
          description: job.job_description,
          scheduled_date: job.date,
          address: job.job_address,
          source: 'servicem8',
        }));
      }
    }

    // Combine local and ServiceM8 bookings
    const allBookings = [
      ...bookings.map(b => ({ ...b, source: 'local' })),
      ...servicem8Bookings,
    ];

    res.json({ bookings: allBookings });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Get a specific booking
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const customerId = req.customer.id;

    // First try local database
    let booking = db.findBookingById(id, customerId);

    if (booking) {
      return res.json({ booking: { ...booking, source: 'local' } });
    }

    // If not found locally, try ServiceM8
    const servicem8 = createServiceM8Client();
    if (servicem8) {
      const result = await servicem8.getJobByUuid(id);
      if (result.success && result.data) {
        const job = result.data;
        return res.json({
          booking: {
            id: job.uuid,
            job_number: job.generated_job_id || job.uuid.substring(0, 8),
            status: job.status,
            description: job.job_description,
            scheduled_date: job.date,
            address: job.job_address,
            source: 'servicem8',
          },
        });
      }
    }

    res.status(404).json({ error: 'Booking not found' });
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

// Get attachments for a booking
router.get('/:id/attachments', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const customerId = req.customer.id;

    // Verify booking belongs to customer
    const booking = db.findBookingById(id, customerId);

    let attachments = [];

    if (booking) {
      // Get local attachments
      attachments = db.findAttachmentsByBookingId(id);
    }

    // Try ServiceM8 if configured
    const servicem8 = createServiceM8Client();
    if (servicem8) {
      const result = await servicem8.getJobAttachments(id);
      if (result.success && result.data.length > 0) {
        const servicem8Attachments = result.data.map(att => ({
          id: att.uuid,
          booking_id: id,
          filename: att.attachment_name || 'Attachment',
          file_type: att.file_type,
          file_url: att.url,
          source: 'servicem8',
        }));
        attachments = [...attachments, ...servicem8Attachments];
      }
    }

    res.json({ attachments });
  } catch (error) {
    console.error('Error fetching attachments:', error);
    res.status(500).json({ error: 'Failed to fetch attachments' });
  }
});

module.exports = router;
