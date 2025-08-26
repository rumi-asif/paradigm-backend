#!/usr/bin/env node
const mockStorage = require('../src/database/mock-storage');
const config = require('../config/environment');

console.log('🔄 Setting up mock database...');

try {
  // Initialize with test data
  mockStorage.initializeWithTestData(config.TEST_USERS, config.TEST_GROUPS);
  
  const stats = mockStorage.getStats();
  console.log('✅ Mock database setup completed');
  console.log(`📊 Users: ${stats.users}, Groups: ${stats.groups}, Sessions: ${stats.sessions}`);
} catch (error) {
  console.error('❌ Error setting up mock database:', error);
  process.exit(1);
} 