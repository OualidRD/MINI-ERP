import dotenv from 'dotenv';
dotenv.config();

import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

async function createSchema() {
  const client = postgres(connectionString);

  try {
    console.log('🚀 Creating database schema...');

    // Create tables
    await client`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        password TEXT NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'operator',
        supervisor_id INTEGER,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created users table');

    await client`
      CREATE TABLE IF NOT EXISTS leads (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        company VARCHAR(255),
        source VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'new',
        assigned_to_id INTEGER,
        estimated_value DECIMAL(12,2),
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created leads table');

    await client`
      CREATE TABLE IF NOT EXISTS lead_comments (
        id SERIAL PRIMARY KEY,
        lead_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        comment TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created lead_comments table');

    await client`
      CREATE TABLE IF NOT EXISTS clients (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        company VARCHAR(255),
        address TEXT,
        city VARCHAR(100),
        country VARCHAR(100),
        total_income DECIMAL(12,2) DEFAULT 0,
        notes TEXT,
        converted_from_lead_id INTEGER,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created clients table');

    await client`
      CREATE TABLE IF NOT EXISTS client_comments (
        id SERIAL PRIMARY KEY,
        client_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        comment TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created client_comments table');

    await client`
      CREATE TABLE IF NOT EXISTS activity_history (
        id SERIAL PRIMARY KEY,
        client_id INTEGER NOT NULL,
        user_id INTEGER,
        action VARCHAR(255) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created activity_history table');

    await client`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        type VARCHAR(100) NOT NULL,
        category VARCHAR(100),
        base_price DECIMAL(12,2) NOT NULL,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created products table');

    await client`
      CREATE TABLE IF NOT EXISTS client_products (
        id SERIAL PRIMARY KEY,
        client_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        assigned_price DECIMAL(12,2) NOT NULL,
        assigned_at TIMESTAMP DEFAULT NOW(),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created client_products table');

    await client`
      CREATE TABLE IF NOT EXISTS claims (
        id SERIAL PRIMARY KEY,
        client_id INTEGER NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'submitted',
        assigned_to_id INTEGER,
        submitted_at TIMESTAMP DEFAULT NOW(),
        resolved_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created claims table');

    await client`
      CREATE TABLE IF NOT EXISTS claim_attachments (
        id SERIAL PRIMARY KEY,
        claim_id INTEGER NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        file_path TEXT NOT NULL,
        file_type VARCHAR(50),
        file_size INTEGER,
        uploaded_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created claim_attachments table');

    await client`
      CREATE TABLE IF NOT EXISTS claim_comments (
        id SERIAL PRIMARY KEY,
        claim_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        comment TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Created claim_comments table');

    console.log('\n✅ All tables created successfully!');
  } catch (error) {
    console.error('❌ Error creating schema:', error.message);
  } finally {
    await client.end();
  }
}

createSchema();
