const mongoose = require('mongoose');
require('dotenv').config();

const Event = require('../models/Event');
const Admin = require('../models/Admin');

// Sample events data
const sampleEvents = [
  {
    name: 'Tech Fest 2025',
    description: 'Annual technology festival featuring innovations, competitions, and workshops. Join us for three days of cutting-edge technology demonstrations.',
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    time: '10:00 AM',
    venue: 'Main Auditorium',
    registerLink: 'https://example.com/register/techfest',
    moreDetailsLink: 'https://example.com/details/techfest',
    status: 'active',
    capacity: 500,
    tags: ['technology', 'innovation', 'competition'],
    registrationDeadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)
  },
  {
    name: 'Cultural Night',
    description: 'A spectacular evening of cultural performances, music, dance, and entertainment showcasing the diverse talents of our students.',
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    time: '06:00 PM',
    venue: 'Open Ground',
    registerLink: 'https://example.com/register/cultural',
    moreDetailsLink: 'https://example.com/details/cultural',
    status: 'active',
    capacity: 1000,
    tags: ['culture', 'performance', 'entertainment'],
    registrationDeadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
  },
  {
    name: 'Workshop on AI & Machine Learning',
    description: 'Hands-on workshop covering fundamentals of Artificial Intelligence and Machine Learning with practical implementations.',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    time: '02:00 PM',
    venue: 'Computer Science Lab',
    registerLink: 'https://example.com/register/ai-workshop',
    moreDetailsLink: 'https://example.com/details/ai-workshop',
    status: 'active',
    capacity: 50,
    tags: ['workshop', 'ai', 'machine-learning', 'technology'],
    registrationDeadline: new Date(Date.now() + 2 * 60 * 60 * 1000)
  },
  {
    name: 'Annual Sports Championship',
    description: 'Inter-college sports competition featuring various indoor and outdoor games. Show your sporting spirit!',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    time: '08:00 AM',
    venue: 'Sports Complex',
    registerLink: 'https://example.com/register/sports',
    moreDetailsLink: 'https://example.com/details/sports',
    status: 'active',
    capacity: 200,
    tags: ['sports', 'competition', 'athletics'],
    registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
  },
  {
    name: 'Photography Exhibition',
    description: 'Showcase of stunning photography work by students and faculty. Explore different themes and techniques.',
    date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    time: '11:00 AM',
    venue: 'Art Gallery',
    registerLink: 'https://example.com/register/photography',
    moreDetailsLink: 'https://example.com/details/photography',
    status: 'active',
    capacity: 100,
    tags: ['photography', 'art', 'exhibition'],
    registrationDeadline: new Date(Date.now() + 6 * 60 * 60 * 1000)
  },
  {
    name: 'Entrepreneurship Seminar',
    description: 'Learn from successful entrepreneurs about starting and growing your own business. Network with like-minded individuals.',
    date: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    time: '03:00 PM',
    venue: 'Conference Hall',
    registerLink: 'https://example.com/register/entrepreneurship',
    moreDetailsLink: 'https://example.com/details/entrepreneurship',
    status: 'active',
    capacity: 150,
    tags: ['business', 'entrepreneurship', 'seminar'],
    registrationDeadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
  },
  {
    name: 'Music Concert',
    description: 'Live music performances by talented student bands and guest artists. An evening of melodious entertainment.',
    date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    time: '07:00 PM',
    venue: 'Main Auditorium',
    registerLink: 'https://example.com/register/concert',
    moreDetailsLink: 'https://example.com/details/concert',
    status: 'postponed',
    capacity: 400,
    tags: ['music', 'concert', 'entertainment'],
    registrationDeadline: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000)
  },
  {
    name: 'Coding Bootcamp',
    description: 'Intensive coding workshop covering modern web development technologies and best practices.',
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    time: '09:00 AM',
    venue: 'IT Lab',
    registerLink: 'https://example.com/register/bootcamp',
    moreDetailsLink: 'https://example.com/details/bootcamp',
    status: 'closed',
    capacity: 30,
    tags: ['coding', 'web-development', 'workshop'],
    registrationDeadline: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000)
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('📦 Connected to MongoDB for seeding...');

    // Clear existing data
    await Event.deleteMany({});
    console.log('🗑️  Cleared existing events');

    // Create default admin if not exists
    await Admin.createDefaultAdmin();

    // Insert sample events
    const createdEvents = await Event.insertMany(sampleEvents);
    console.log(`✅ Created ${createdEvents.length} sample events`);

    // Display created events summary
    console.log('\n📅 Created Events Summary:');
    createdEvents.forEach((event, index) => {
      console.log(`${index + 1}. ${event.name} - ${event.date.toDateString()} at ${event.time} (${event.status})`);
    });

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n🔐 Default Admin Credentials:');
    console.log(`Email: ${process.env.ADMIN_EMAIL}`);
    console.log(`Password: ${process.env.ADMIN_PASSWORD}`);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('📦 Database connection closed');
    process.exit(0);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleEvents };
