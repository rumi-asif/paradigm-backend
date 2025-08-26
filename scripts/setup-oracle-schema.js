#!/usr/bin/env node

require('dotenv').config();
const oracleConnection = require('../src/database/oracle-nosql-cloud/connection');
const OracleNoSQLSchema = require('../src/database/oracle-nosql-cloud/schema');

console.log('🗄️ Setting up Oracle NoSQL Cloud Database Schema...\n');

async function setupSchema() {
  try {
    // Connect to Oracle NoSQL Cloud
    console.log('1️⃣ Connecting to Oracle NoSQL Cloud...');
    await oracleConnection.connect();
    
    // Get client instance
    const client = oracleConnection.getClient();
    
    // Create schema instance
    const schema = new OracleNoSQLSchema(client);
    
    // Create all tables
    console.log('\n2️⃣ Creating database tables...');
    await schema.createAllTables();
    
    // List tables to verify
    console.log('\n3️⃣ Verifying tables...');
    const tables = await schema.listTables();
    console.log('Created tables:', tables);
    
    // Disconnect
    console.log('\n4️⃣ Disconnecting...');
    await oracleConnection.disconnect();
    
    console.log('\n✅ Database schema setup completed successfully!');
    console.log('\n📊 Your Oracle NoSQL Cloud database now has:');
    console.log('   • users table - for user authentication');
    console.log('   • sessions table - for user sessions');
    console.log('   • groups table - for developer groups');
    console.log('   • projects table - for project management');
    console.log('   • chats table - for chat conversations');
    console.log('   • knowledge_bases table - for KB articles');
    console.log('   • instructions table - for process instructions');
    console.log('   • files table - for file storage');
    console.log('   • history table - for audit trail');
    
  } catch (error) {
    console.error('\n❌ Schema setup failed:', error.message);
    console.error('\n🔍 Troubleshooting tips:');
    console.error('1. Ensure Oracle NoSQL Cloud connection is working');
    console.error('2. Check user has CREATE TABLE permissions');
    console.error('3. Verify database service is running');
    console.error('4. Check for any existing table conflicts');
    
    process.exit(1);
  }
}

setupSchema();
