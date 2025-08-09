const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name: String,
  description: String,
  date: Date,
  time: String,
  venue: String,
  registerLink: String,
  moreDetailsLink: String,
  status: {
    type: String,
    enum: ['active', 'postponed', 'closed'],
    default: 'active'
  },
  capacity: Number,
  tags: [String],
  registrationDeadline: Date,
  isActive: {
    type: Boolean,
    default: true
  }
});

// Optional: add your static methods (e.g., getUpcomingEvents)
eventSchema.statics.getUpcomingEvents = function () {
  const now = new Date();
  return this.find({ date: { $gte: now }, isActive: true }).sort({ date: 1 });
};

eventSchema.statics.getClosingRegistrations = function () {
  const inTwoDays = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  return this.find({ registrationDeadline: { $lte: inTwoDays }, isActive: true }).sort({ registrationDeadline: 1 });
};

eventSchema.statics.getEventsByDate = function (dateString) {
  const date = new Date(dateString);
  const nextDay = new Date(date);
  nextDay.setDate(date.getDate() + 1);
  return this.find({
    date: { $gte: date, $lt: nextDay },
    isActive: true
  }).sort({ date: 1 });
};

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
