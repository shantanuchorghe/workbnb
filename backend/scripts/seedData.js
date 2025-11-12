const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models
const User = require('../models/User');
const Workspace = require('../models/Workspace');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/workbnb', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedData = async () => {
  try {
    console.log('🌱 Starting to seed database...');

    // Clear existing data
    await User.deleteMany({});
    await Workspace.deleteMany({});
    await Booking.deleteMany({});
    await Review.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create Admin User
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@workbnb.com',
      password: 'admin123',
      phone: '9876543210',
      role: 'admin',
      isVerified: true
    });
    console.log('👤 Created admin user');

    // Create Provider Users
    const providers = await User.create([
      {
        name: 'Sarah Johnson',
        email: 'sarah@coworking.com',
        password: 'provider123',
        phone: '9876543211',
        role: 'provider',
        isVerified: true,
        providerProfile: {
          businessName: 'Creative Coworking Space',
          businessType: 'Coworking',
          licenseNumber: 'CW001',
          taxId: 'TAX123456'
        }
      },
      {
        name: 'Mike Chen',
        email: 'mike@offices.com',
        password: 'provider123',
        phone: '9876543212',
        role: 'provider',
        isVerified: true,
        providerProfile: {
          businessName: 'Premium Office Solutions',
          businessType: 'Office Rental',
          licenseNumber: 'OFF002',
          taxId: 'TAX123457'
        }
      },
      {
        name: 'Emily Davis',
        email: 'emily@meetings.com',
        password: 'provider123',
        phone: '9876543213',
        role: 'provider',
        isVerified: true,
        providerProfile: {
          businessName: 'Meeting Rooms Plus',
          businessType: 'Meeting Rooms',
          licenseNumber: 'MR003',
          taxId: 'TAX123458'
        }
      }
    ]);
    console.log('🏢 Created provider users');

    // Create Regular Users
    const users = await User.create([
      {
        name: 'John Smith',
        email: 'john@email.com',
        password: 'user123',
        phone: '9876543214',
        role: 'user',
        isVerified: true
      },
      {
        name: 'Alice Brown',
        email: 'alice@email.com',
        password: 'user123',
        phone: '9876543215',
        role: 'user',
        isVerified: true
      },
      {
        name: 'David Wilson',
        email: 'david@email.com',
        password: 'user123',
        phone: '9876543216',
        role: 'user',
        isVerified: true
      }
    ]);
    console.log('👥 Created regular users');

    // Create Workspaces
    const workspaces = await Workspace.create([
      {
        title: 'Modern Co-working Space - Downtown',
        description: 'A beautifully designed co-working space in the heart of downtown. Perfect for freelancers, startups, and remote workers. Features high-speed internet, comfortable seating, meeting rooms, and a fully equipped kitchen.',
        provider: providers[0]._id,
        address: {
          street: '123 Business Avenue',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400001',
          country: 'India',
          coordinates: {
            latitude: 19.0760,
            longitude: 72.8777
          }
        },
        pricing: {
          hourly: 250,
          daily: 1800,
          weekly: 12000,
          monthly: 45000
        },
        capacity: 50,
        amenities: [
          { name: 'WiFi', icon: 'wifi', description: 'High-speed internet' },
          { name: 'Coffee', icon: 'coffee', description: 'Free coffee and tea' },
          { name: 'Parking', icon: 'parking', description: 'Free parking available' },
          { name: 'Meeting Rooms', icon: 'meeting', description: 'Private meeting rooms' },
          { name: 'Kitchen', icon: 'kitchen', description: 'Fully equipped kitchen' },
          { name: 'Printing', icon: 'printer', description: 'Printing and scanning' }
        ],
        images: [
          {
            public_id: 'workspace1_1',
            url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
            alt: 'Modern co-working space'
          },
          {
            public_id: 'workspace1_2',
            url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
            alt: 'Co-working area'
          }
        ],
        category: 'co-working',
        isActive: true,
        isVerified: true,
        rating: {
          average: 4.8,
          count: 24
        }
      },
      {
        title: 'Executive Meeting Room - Business District',
        description: 'Professional meeting room perfect for client presentations, team meetings, and corporate events. Features large screen display, whiteboard, comfortable seating for up to 12 people, and complimentary refreshments.',
        provider: providers[1]._id,
        address: {
          street: '456 Corporate Plaza',
          city: 'Delhi',
          state: 'Delhi',
          zipCode: '110001',
          country: 'India',
          coordinates: {
            latitude: 28.6139,
            longitude: 77.2090
          }
        },
        pricing: {
          hourly: 500,
          daily: 3500,
          weekly: 20000,
          monthly: 75000
        },
        capacity: 12,
        amenities: [
          { name: 'WiFi', icon: 'wifi', description: 'High-speed internet' },
          { name: 'Projector', icon: 'projector', description: 'HD projector and screen' },
          { name: 'Whiteboard', icon: 'whiteboard', description: 'Large whiteboard' },
          { name: 'Parking', icon: 'parking', description: 'Valet parking' },
          { name: 'Refreshments', icon: 'coffee', description: 'Complimentary refreshments' },
          { name: 'Climate Control', icon: 'ac', description: 'Air conditioning' }
        ],
        images: [
          {
            public_id: 'workspace2_1',
            url: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
            alt: 'Executive meeting room'
          }
        ],
        category: 'meeting-room',
        isActive: true,
        isVerified: true,
        rating: {
          average: 4.6,
          count: 18
        }
      },
      {
        title: 'Private Office Suite - Tech Hub',
        description: 'Spacious private office suite ideal for small teams and growing companies. Includes dedicated workstations, private meeting area, storage space, and access to building amenities.',
        provider: providers[2]._id,
        address: {
          street: '789 Tech Park',
          city: 'Bangalore',
          state: 'Karnataka',
          zipCode: '560001',
          country: 'India',
          coordinates: {
            latitude: 12.9716,
            longitude: 77.5946
          }
        },
        pricing: {
          hourly: 400,
          daily: 2800,
          weekly: 16000,
          monthly: 60000
        },
        capacity: 8,
        amenities: [
          { name: 'WiFi', icon: 'wifi', description: 'High-speed internet' },
          { name: 'Desks', icon: 'desk', description: 'Ergonomic workstations' },
          { name: 'Storage', icon: 'storage', description: 'Secure storage space' },
          { name: 'Meeting Area', icon: 'meeting', description: 'Private meeting space' },
          { name: 'Parking', icon: 'parking', description: 'Dedicated parking' },
          { name: 'Security', icon: 'security', description: '24/7 security' }
        ],
        images: [
          {
            public_id: 'workspace3_1',
            url: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
            alt: 'Private office suite'
          }
        ],
        category: 'private-office',
        isActive: true,
        isVerified: true,
        rating: {
          average: 4.7,
          count: 15
        }
      },
      {
        title: 'Event Space - Conference Center',
        description: 'Large event space perfect for conferences, workshops, training sessions, and corporate events. Can accommodate up to 100 people with professional AV equipment and catering facilities.',
        provider: providers[0]._id,
        address: {
          street: '321 Convention Center',
          city: 'Pune',
          state: 'Maharashtra',
          zipCode: '411001',
          country: 'India',
          coordinates: {
            latitude: 18.5204,
            longitude: 73.8567
          }
        },
        pricing: {
          hourly: 800,
          daily: 5000,
          weekly: 30000,
          monthly: 100000
        },
        capacity: 100,
        amenities: [
          { name: 'WiFi', icon: 'wifi', description: 'High-speed internet' },
          { name: 'AV Equipment', icon: 'av', description: 'Professional AV setup' },
          { name: 'Stage', icon: 'stage', description: 'Elevated stage' },
          { name: 'Parking', icon: 'parking', description: 'Ample parking' },
          { name: 'Catering', icon: 'catering', description: 'Catering facilities' },
          { name: 'Air Conditioning', icon: 'ac', description: 'Climate control' }
        ],
        images: [
          {
            public_id: 'workspace4_1',
            url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
            alt: 'Event space'
          }
        ],
        category: 'event-space',
        isActive: true,
        isVerified: true,
        rating: {
          average: 4.5,
          count: 12
        }
      },
      {
        title: 'Hot Desk - Flexible Working',
        description: 'Flexible hot desk arrangement perfect for digital nomads and remote workers. Choose your spot, plug in, and get to work. Access to all common areas and amenities.',
        provider: providers[1]._id,
        address: {
          street: '654 Startup Hub',
          city: 'Hyderabad',
          state: 'Telangana',
          zipCode: '500001',
          country: 'India',
          coordinates: {
            latitude: 17.3850,
            longitude: 78.4867
          }
        },
        pricing: {
          hourly: 150,
          daily: 1000,
          weekly: 6000,
          monthly: 22000
        },
        capacity: 30,
        amenities: [
          { name: 'WiFi', icon: 'wifi', description: 'High-speed internet' },
          { name: 'Power Outlets', icon: 'power', description: 'Multiple power outlets' },
          { name: 'Coffee', icon: 'coffee', description: 'Free coffee' },
          { name: 'Parking', icon: 'parking', description: 'Free parking' },
          { name: 'Lounge', icon: 'lounge', description: 'Relaxation area' },
          { name: 'Phone Booths', icon: 'phone', description: 'Private phone booths' }
        ],
        images: [
          {
            public_id: 'workspace5_1',
            url: 'https://images.unsplash.com/photo-1497366412874-3415097a27e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
            alt: 'Hot desk area'
          }
        ],
        category: 'hot-desk',
        isActive: true,
        isVerified: true,
        rating: {
          average: 4.4,
          count: 28
        }
      }
    ]);
    console.log('🏢 Created workspaces');

    // Create Bookings
    const bookings = await Booking.create([
      {
        user: users[0]._id,
        workspace: workspaces[0]._id,
        provider: workspaces[0].provider,
        bookingDetails: {
          startDate: new Date('2024-01-15'),
          endDate: new Date('2024-01-15'),
          startTime: '09:00',
          endTime: '17:00',
          duration: 8,
          guests: 2
        },
        pricing: {
          basePrice: 2000,
          taxes: 360,
          serviceFee: 100,
          totalAmount: 2460
        },
        status: 'completed',
        payment: {
          status: 'paid',
          method: 'card',
          transactionId: 'TXN123456',
          paidAt: new Date('2024-01-14')
        }
      },
      {
        user: users[1]._id,
        workspace: workspaces[1]._id,
        provider: workspaces[1].provider,
        bookingDetails: {
          startDate: new Date('2024-01-20'),
          endDate: new Date('2024-01-20'),
          startTime: '14:00',
          endTime: '16:00',
          duration: 2,
          guests: 8
        },
        pricing: {
          basePrice: 1000,
          taxes: 180,
          serviceFee: 50,
          totalAmount: 1230
        },
        status: 'confirmed',
        payment: {
          status: 'paid',
          method: 'upi',
          transactionId: 'TXN123457',
          paidAt: new Date('2024-01-19')
        }
      },
      {
        user: users[2]._id,
        workspace: workspaces[2]._id,
        provider: workspaces[2].provider,
        bookingDetails: {
          startDate: new Date('2024-01-25'),
          endDate: new Date('2024-01-25'),
          startTime: '10:00',
          endTime: '18:00',
          duration: 8,
          guests: 4
        },
        pricing: {
          basePrice: 3200,
          taxes: 576,
          serviceFee: 160,
          totalAmount: 3936
        },
        status: 'pending',
        payment: {
          status: 'pending',
          method: 'card'
        }
      }
    ]);
    console.log('📅 Created bookings');

    // Create Reviews
    await Review.create([
      {
        user: users[0]._id,
        workspace: workspaces[0]._id,
        booking: bookings[0]._id,
        rating: {
          overall: 5,
          cleanliness: 5,
          amenities: 5,
          location: 4,
          value: 5
        },
        comment: 'Excellent co-working space! Great atmosphere, fast WiFi, and friendly staff. Perfect for remote work.',
        isVerified: true
      },
      {
        user: users[1]._id,
        workspace: workspaces[1]._id,
        booking: bookings[1]._id,
        rating: {
          overall: 4,
          cleanliness: 5,
          amenities: 4,
          location: 5,
          value: 4
        },
        comment: 'Professional meeting room with all the necessary equipment. Perfect for client presentations.',
        isVerified: true
      }
    ]);
    console.log('⭐ Created reviews');

    console.log('✅ Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`👤 Users: ${await User.countDocuments()}`);
    console.log(`🏢 Workspaces: ${await Workspace.countDocuments()}`);
    console.log(`📅 Bookings: ${await Booking.countDocuments()}`);
    console.log(`⭐ Reviews: ${await Review.countDocuments()}`);
    
    console.log('\n🔐 Test Accounts:');
    console.log('Admin: admin@workbnb.com / admin123');
    console.log('Provider: sarah@coworking.com / provider123');
    console.log('User: john@email.com / user123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    mongoose.connection.close();
  }
};

seedData();
