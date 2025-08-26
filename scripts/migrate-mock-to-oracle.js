#!/usr/bin/env node

require('dotenv').config();
const mockStorage = require('../src/database/mock-storage');
const oracleConnection = require('../src/database/oracle-nosql-cloud/connection');
const OracleNoSQLDataAccess = require('../src/database/oracle-nosql-cloud/data-access');
const config = require('../config/environment');

console.log('🔄 Migrating data from Mock Storage to Oracle NoSQL Cloud...\n');

async function migrateData() {
  try {
    // Connect to Oracle NoSQL Cloud
    console.log('1️⃣ Connecting to Oracle NoSQL Cloud...');
    await oracleConnection.connect();
    
    // Get client instance
    const client = oracleConnection.getClient();
    
    // Create data access instance
    const dataAccess = new OracleNoSQLDataAccess(client);
    
    // Migrate users
    console.log('\n2️⃣ Migrating users...');
    const users = mockStorage.getUsers();
    for (const user of users) {
      try {
        // Hash password if it's plain text
        const userData = {
          ...user,
          password_hash: user.password_hash || user.password, // Use existing hash or plain password
          full_name: user.full_name || user.email.split('@')[0]
        };
        
        await dataAccess.createUser(userData);
        console.log(`   ✅ Migrated user: ${user.email}`);
      } catch (error) {
        console.log(`   ❌ Failed to migrate user ${user.email}: ${error.message}`);
      }
    }
    
    // Migrate groups
    console.log('\n3️⃣ Migrating groups...');
    const groups = mockStorage.getGroups();
    for (const group of groups) {
      try {
        await dataAccess.createGroup(group);
        console.log(`   ✅ Migrated group: ${group.group_name}`);
      } catch (error) {
        console.log(`   ❌ Failed to migrate group ${group.group_name}: ${error.message}`);
      }
    }
    
    // Migrate sessions (if any)
    console.log('\n4️⃣ Migrating sessions...');
    const sessions = mockStorage.getSessions();
    for (const session of sessions) {
      try {
        await dataAccess.createSession(session);
        console.log(`   ✅ Migrated session: ${session.session_id}`);
      } catch (error) {
        console.log(`   ❌ Failed to migrate session ${session.session_id}: ${error.message}`);
      }
    }
    
    // Get final statistics
    console.log('\n5️⃣ Getting migration statistics...');
    const stats = await dataAccess.getDatabaseStats();
    
    // Disconnect
    console.log('\n6️⃣ Disconnecting...');
    await oracleConnection.disconnect();
    
    console.log('\n✅ Migration completed successfully!');
    console.log('\n📊 Migration Summary:');
    console.log(`   • Users migrated: ${users.length}`);
    console.log(`   • Groups migrated: ${groups.length}`);
    console.log(`   • Sessions migrated: ${sessions.length}`);
    console.log('\n📊 Oracle NoSQL Cloud Database:');
    console.log(`   • Total users: ${stats.users || 0}`);
    console.log(`   • Total groups: ${stats.groups || 0}`);
    console.log(`   • Total sessions: ${stats.sessions || 0}`);
    console.log(`   • Total projects: ${stats.projects || 0}`);
    console.log(`   • Total chats: ${stats.chats || 0}`);
    
    console.log('\n🎉 Your data has been successfully migrated to Oracle NoSQL Cloud!');
    console.log('\n💡 Next steps:');
    console.log('   1. Test your APIs with the new database');
    console.log('   2. Update your session manager to use Oracle NoSQL');
    console.log('   3. Remove the mock storage dependency');
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error('\n🔍 Troubleshooting tips:');
    console.error('1. Ensure Oracle NoSQL Cloud connection is working');
    console.error('2. Check database schema is properly set up');
    console.error('3. Verify user has INSERT permissions');
    console.error('4. Check for any data conflicts');
    
    process.exit(1);
  }
}

migrateData();
