#!/usr/bin/env node

require('dotenv').config();
const oracleConnection = require('../src/database/oracle-nosql-cloud/connection');

console.log('🧪 Testing Oracle NoSQL Cloud Connection...\n');

async function testConnection() {
  try {
    // Test connection
    console.log('1️⃣ Testing connection...');
    await oracleConnection.connect();
    
    // Test health check
    console.log('\n2️⃣ Testing health check...');
    const health = await oracleConnection.healthCheck();
    console.log('Health Status:', health);
    
    // Test disconnection
    console.log('\n3️⃣ Testing disconnection...');
    await oracleConnection.disconnect();
    
    console.log('\n✅ All tests passed! Oracle NoSQL Cloud connection is working.');
    
  } catch (error) {
    console.error('\n❌ Connection test failed:', error.message);
    console.error('\n🔍 Troubleshooting tips:');
    console.error('1. Check your .env file has all required variables');
    console.error('2. Verify your Oracle Cloud credentials are correct');
    console.error('3. Ensure your NoSQL database is running');
    console.error('4. Check network connectivity to Oracle Cloud');
    
    process.exit(1);
  }
}

testConnection();
