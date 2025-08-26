#!/usr/bin/env node
const mockStorage = require('../src/database/mock-storage');
const config = require('../config/environment');

console.log('🔄 Seeding test data...');

try {
  mockStorage.initializeWithTestData(config.TEST_USERS, config.TEST_GROUPS);
  
  const stats = mockStorage.getStats();
  console.log('✅ Test data seeded successfully');
  console.log(`📊 Users: ${stats.users}, Groups: ${stats.groups}, Sessions: ${stats.sessions}`);
} catch (error) {
  console.error('❌ Error seeding test data:', error);
  process.exit(1);
} 