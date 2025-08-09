const express = require('express');
const { body, validationResult, param } = require('express-validator');
const Event = require('../models/Event');
const auth = require('../middleware/auth');

const router = express.Router();
const { isURL } = require('validator');
// GET /api/events
router.get('/', async (req, res) => {
  try {
    const { date, status, upcoming, closing, limit = 50, page = 1, sort = 'date' } = req.query;
    let query = { isActive: true };

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }
    if (status) query.status = status;

    let events;
    if (upcoming === 'true') {
      events = await Event.getUpcomingEvents(parseInt(limit));
    } else if (closing === 'true') {
      events = await Event.getClosingRegistrations(parseInt(limit));
    } else {
      const skip = (parseInt(page) - 1) * parseInt(limit);
      let sortQuery = sort === 'name' ? { name: 1 } : sort === 'created' ? { createdAt: -1 } : { date: 1, time: 1 };
      events = await Event.find(query).sort(sortQuery).limit(parseInt(limit)).skip(skip);
    }

    res.json({ success: true, count: events.length, events });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching events' });
  }
});

// GET /api/events/date/:date
router.get('/date/:date', [
  param('date').isISO8601().withMessage('Please provide a valid date in YYYY-MM-DD format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const events = await Event.getEventsByDate(req.params.date);
    res.json({ success: true, date: req.params.date, count: events.length, events });
  } catch (error) {
    console.error('Get events by date error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching events by date' });
  }
});

// GET /api/events/:id
router.get('/:id', [
  param('id').isMongoId().withMessage('Invalid event ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const event = await Event.findOne({ _id: req.params.id, isActive: true });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    res.json({ success: true, event });
  } catch (error) {
    console.error('Get event by ID error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching event' });
  }
});

// POST /api/events
// Replace the POST route validation in your routes/events.js with this:

// POST /api/events
router.post('/', auth, [
  body('name').isLength({ min: 1, max: 100 }).withMessage('Event name is required and must be between 1-100 characters'),
  body('description').isLength({ min: 1, max: 1000 }).withMessage('Description is required and must be between 1-1000 characters'),
  body('date').isISO8601().withMessage('Valid date required (YYYY-MM-DD format)'),
  // More flexible time validation - allows multiple spaces and various formats
  body('time').matches(/^(0?[1-9]|1[0-2]):[0-5][0-9]\s*(AM|PM)$/i).withMessage('Valid time required (e.g., 10:00 AM)'),
  body('venue').isLength({ min: 1, max: 200 }).withMessage('Venue is required and must be between 1-200 characters'),
  body('registerLink').optional().custom((value) => {
    if (value && value.trim() !== '' && !isURL(value)) {
      throw new Error('Register link must be a valid URL');
    }
    return true;
  }),
  body('moreDetailsLink').optional().custom((value) => {
    if (value && value.trim() !== '' && !isURL(value)) {
      throw new Error('More details link must be a valid URL');
    }
    return true;
  })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array()); // Add logging
      return res.status(400).json({ 
        success: false, 
        errors: errors.array().map(err => err.msg) // Return just the messages
      });
    }

    // Clean up the data before saving
    const eventData = {
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      date: new Date(req.body.date),
      time: req.body.time.trim(),
      venue: req.body.venue.trim(),
      registerLink: req.body.registerLink ? req.body.registerLink.trim() : '',
      moreDetailsLink: req.body.moreDetailsLink ? req.body.moreDetailsLink.trim() : ''
    };

    const event = new Event(eventData);
    await event.save();
    
    console.log('Event created successfully:', event); // Add logging
    res.status(201).json({ success: true, message: 'Event created successfully', event });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ success: false, message: 'Server error creating event' });
  }
});

// PUT /api/events/:id
router.put('/:id', auth, [
  param('id').isMongoId().withMessage('Invalid event ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const event = await Event.findOne({ _id: req.params.id, isActive: true });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    Object.assign(event, req.body);
    if (req.body.date) event.date = new Date(req.body.date);
    await event.save();

    res.json({ success: true, message: 'Event updated successfully', event });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ success: false, message: 'Server error updating event' });
  }
});

// PATCH /api/events/:id/status
router.patch('/:id/status', auth, [
  param('id').isMongoId().withMessage('Invalid event ID'),
  body('status').isIn(['active', 'postponed', 'cancelled', 'closed'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      { status: req.body.status },
      { new: true }
    );

    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, message: 'Event status updated successfully', event });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ success: false, message: 'Server error updating status' });
  }
});


// DELETE /api/events/:id
router.delete('/:id', auth, [
  param('id').isMongoId().withMessage('Invalid event ID')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors in delete:', errors.array());
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    console.log('Attempting to delete event with ID:', req.params.id);
    
    // Find the event first
    const event = await Event.findOne({ _id: req.params.id, isActive: true });
    
    if (!event) {
      console.log('Event not found for deletion:', req.params.id);
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    console.log('Found event to delete:', event.name);
    
    // Soft delete - set isActive to false
    event.isActive = false;
    await event.save();

    console.log('Event deleted successfully:', event._id);
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting event', error: error.message });
  }
});
// GET /api/events/stats/overview
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfToday = new Date(startOfToday.getTime() + 86400000);

    const stats = {
      totalEvents: await Event.countDocuments({ isActive: true }),
      activeEvents: await Event.countDocuments({ isActive: true, status: 'active' }),
      todaysEvents: await Event.countDocuments({ date: { $gte: startOfToday, $lt: endOfToday }, isActive: true }),
      upcomingEvents: await Event.countDocuments({ date: { $gte: today }, status: 'active', isActive: true }),
      closingRegistrations: await Event.countDocuments({
        registrationDeadline: { $gte: today, $lte: new Date(today.getTime() + 86400000) },
        status: 'active',
        isActive: true
      })
    };
    stats.inactiveEvents = stats.totalEvents - stats.activeEvents;

    res.json({ success: true, stats });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching statistics' });
  }
});

module.exports = router;
