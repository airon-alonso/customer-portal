const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'database.json');

// Default database structure
const defaultDb = {
  customers: [],
  bookings: [],
  attachments: [],
  messages: [],
  sessions: []
};

// Load or create database
function loadDb() {
  try {
    if (fs.existsSync(dbPath)) {
      const data = fs.readFileSync(dbPath, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading database:', error);
  }
  return { ...defaultDb };
}

// Save database
function saveDb(data) {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving database:', error);
  }
}

// In-memory database
let db = loadDb();

// Database API (mimics simple ORM)
const database = {
  // Customers
  findCustomerByEmailAndPhone(email, phone) {
    return db.customers.find(
      c => c.email.toLowerCase() === email.toLowerCase() && c.phone === phone
    );
  },

  findCustomerById(id) {
    return db.customers.find(c => c.id === id);
  },

  createCustomer(data) {
    const customer = { id: uuidv4(), created_at: new Date().toISOString(), ...data };
    db.customers.push(customer);
    saveDb(db);
    return customer;
  },

  // Sessions
  createSession(customerId, expiresAt) {
    const session = {
      id: uuidv4(),
      customer_id: customerId,
      created_at: new Date().toISOString(),
      expires_at: expiresAt
    };
    db.sessions.push(session);
    saveDb(db);
    return session;
  },

  findSession(sessionId) {
    const session = db.sessions.find(s => s.id === sessionId);
    if (!session) return null;
    if (new Date(session.expires_at) < new Date()) {
      // Session expired
      db.sessions = db.sessions.filter(s => s.id !== sessionId);
      saveDb(db);
      return null;
    }
    const customer = database.findCustomerById(session.customer_id);
    return customer ? { ...session, customer } : null;
  },

  deleteSession(sessionId) {
    db.sessions = db.sessions.filter(s => s.id !== sessionId);
    saveDb(db);
  },

  // Bookings
  findBookingsByCustomerId(customerId) {
    return db.bookings
      .filter(b => b.customer_id === customerId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  findBookingById(id, customerId) {
    return db.bookings.find(b => b.id === id && b.customer_id === customerId);
  },

  findBookingByIdOnly(id) {
    return db.bookings.find(b => b.id === id);
  },

  createBooking(data) {
    const booking = { id: uuidv4(), created_at: new Date().toISOString(), ...data };
    db.bookings.push(booking);
    saveDb(db);
    return booking;
  },

  // Attachments
  findAttachmentsByBookingId(bookingId) {
    return db.attachments
      .filter(a => a.booking_id === bookingId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  createAttachment(data) {
    const attachment = { id: uuidv4(), created_at: new Date().toISOString(), ...data };
    db.attachments.push(attachment);
    saveDb(db);
    return attachment;
  },

  // Messages
  findMessagesByBookingId(bookingId) {
    return db.messages
      .filter(m => m.booking_id === bookingId)
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  },

  createMessage(data) {
    const message = { id: uuidv4(), created_at: new Date().toISOString(), ...data };
    db.messages.push(message);
    saveDb(db);
    return message;
  }
};

// Initialize with demo data if empty
function initializeDatabase() {
  if (db.customers.length === 0) {
    seedDemoData();
  }
  console.log(`Database loaded: ${db.customers.length} customers, ${db.bookings.length} bookings`);
}

function seedDemoData() {
  const customerId = uuidv4();
  const bookingId1 = uuidv4();
  const bookingId2 = uuidv4();

  // Demo customer
  db.customers.push({
    id: customerId,
    email: 'demo@example.com',
    phone: '555-1234',
    name: 'John Doe',
    created_at: new Date().toISOString()
  });

  // Demo bookings
  db.bookings.push({
    id: bookingId1,
    customer_id: customerId,
    job_number: 'JOB-001',
    status: 'confirmed',
    description: 'HVAC System Installation',
    scheduled_date: '2024-12-15',
    address: '123 Main Street, Sydney NSW 2000',
    created_at: new Date().toISOString()
  });

  db.bookings.push({
    id: bookingId2,
    customer_id: customerId,
    job_number: 'JOB-002',
    status: 'pending',
    description: 'Annual Maintenance Check',
    scheduled_date: '2024-12-20',
    address: '123 Main Street, Sydney NSW 2000',
    created_at: new Date().toISOString()
  });

  // Demo attachments
  db.attachments.push({
    id: uuidv4(),
    booking_id: bookingId1,
    filename: 'quote.pdf',
    file_type: 'application/pdf',
    file_url: '/files/quote.pdf',
    created_at: new Date().toISOString()
  });

  db.attachments.push({
    id: uuidv4(),
    booking_id: bookingId1,
    filename: 'floor-plan.jpg',
    file_type: 'image/jpeg',
    file_url: '/files/floor-plan.jpg',
    created_at: new Date().toISOString()
  });

  // Demo messages
  db.messages.push({
    id: uuidv4(),
    booking_id: bookingId1,
    sender_type: 'staff',
    sender_name: 'Service Team',
    content: 'Your booking has been confirmed. We will arrive between 9-11 AM.',
    created_at: new Date().toISOString()
  });

  db.messages.push({
    id: uuidv4(),
    booking_id: bookingId1,
    sender_type: 'customer',
    sender_name: 'John Doe',
    content: 'Thank you! Is there anything I need to prepare beforehand?',
    created_at: new Date(Date.now() + 60000).toISOString()
  });

  saveDb(db);
  console.log('Demo data seeded successfully');
}

module.exports = { db: database, initializeDatabase };
