import dotenv from 'dotenv';

// Load .env FIRST before any other imports
dotenv.config();

import { db } from './src/db/index.js';
import { users } from './src/db/schema.js';
import { hashPassword } from './src/utils/auth.js';

async function initializeDB() {
  try {
    console.log('🚀 Initializing database...');

    // Check if admin already exists
    const [existingAdmin] = await db.select().from(users).where((u) => u.email === 'admin@example.com');

    if (existingAdmin) {
      console.log('✅ Admin user already exists');
      process.exit(0);
    }

    // Create admin user
    const adminPassword = await hashPassword('password123');

    const [newAdmin] = await db.insert(users).values({
      email: 'admin@example.com',
      fullName: 'Admin User',
      password: adminPassword,
      role: 'admin',
      isActive: true,
    }).returning();

    console.log('✅ Admin user created successfully!');
    console.log('\n📧 Default Credentials:');
    console.log('   Email: admin@example.com');
    console.log('   Password: password123');
    console.log('\n⚠️  Please change this password after first login!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
}

initializeDB();
