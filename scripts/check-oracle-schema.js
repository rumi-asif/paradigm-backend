#!/usr/bin/env node

require('dotenv').config();
const oracleConnection = require('../src/database/oracle-nosql-cloud/connection');
const OracleNoSQLSchema = require('../src/database/oracle-nosql-cloud/schema');

console.log('🔍 Checking Oracle NoSQL Cloud Database Schema...\n');

async function checkSchema() {
  try {
    // Connect to Oracle NoSQL Cloud
    console.log('1️⃣ Connecting to Oracle NoSQL Cloud...');
    await oracleConnection.connect();
    
    // Get client instance
    const client = oracleConnection.getClient();
    
    // Create schema instance
    const schema = new OracleNoSQLSchema(client);
    
    // List all tables
    console.log('\n2️⃣ Checking existing tables...');
    const tables = await schema.listTables();
    console.log('Found tables:', tables);
    
    // Get detailed info for each table
    console.log('\n3️⃣ Getting table details...');
    for (const table of tables) {
      try {
        const info = await schema.getTableInfo(table);
        console.log(`\n📋 Table: ${table}`);
        if (info) {
          console.log(`   Status: Active`);
        } else {
          console.log(`   Status: Error getting info`);
        }
      } catch (error) {
        console.log(`\n📋 Table: ${table}`);
        console.log(`   Status: Error - ${error.message}`);
      }
    }
    
    // Disconnect
    console.log('\n4️⃣ Disconnecting...');
    await oracleConnection.disconnect();
    
    console.log('\n✅ Schema check completed!');
    
  } catch (error) {
    console.error('\n❌ Schema check failed:', error.message);
    process.exit(1);
  }
}

checkSchema();
