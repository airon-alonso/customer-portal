const express = require('express');
const { db } = require('../database');
const { authMiddleware } = require('../middleware/auth');
const { createServiceM8Client } = require('../services/servicem8');

const router = express.Router();

// Get messages for a booking
router.get('/booking/:bookingId', authMiddleware, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const customerId = req.customer.id;

    // Verify booking belongs to customer (for local bookings)
    const booking = db.findBookingById(bookingId, customerId);

    // Get local messages
    let messages = [];
    if (booking) {
      messages = db.findMessagesByBookingId(bookingId);
    }

    // Try ServiceM8 for job activity/notes
    const servicem8 = createServiceM8Client();
    if (servicem8) {
      const result = await servicem8.getJobActivity(bookingId);
      if (result.success && result.data.length > 0) {
        const servicem8Messages = result.data
          .filter(activity => activity.activity_notes)
          .map(activity => ({
            id: activity.uuid,
            booking_id: bookingId,
            sender_type: 'staff',
            sender_name: 'Service Team',
            content: activity.activity_notes,
            created_at: activity.date,
            source: 'servicem8',
          }));
        messages = [...messages, ...servicem8Messages];
      }
    }

    // Sort by creation date
    messages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    res.json({ messages });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send a new message
router.post('/booking/:bookingId', authMiddleware, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { content } = req.body;
    const customer = req.customer;

    console.log(`Sending message for booking ${bookingId} from ${customer.name}`);

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    // Create message locally
    const message = db.createMessage({
      booking_id: bookingId,
      sender_type: 'customer',
      sender_name: customer.name,
      content: content.trim()
    });

    console.log('Message saved locally:', message.id);

    // Also try to add note to ServiceM8 if configured
    let servicem8Synced = false;
    const servicem8 = createServiceM8Client();
    if (servicem8) {
      const noteContent = `Customer Message from ${customer.name}: ${content.trim()}`;
      console.log('Attempting to sync with ServiceM8...');
      const result = await servicem8.addJobNote(bookingId, noteContent);
      servicem8Synced = result.success;
      if (!result.success) {
        console.error('ServiceM8 sync failed:', result.error);
      } else {
        console.log('ServiceM8 sync successful');
      }
    }

    res.status(201).json({
      message,
      servicem8Synced
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

module.exports = router;
