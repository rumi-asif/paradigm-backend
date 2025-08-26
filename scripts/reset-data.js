#!/usr/bin/env node
const mockStorage = require('../src/database/mock-storage');

console.log('🔄 Resetting mock data...');

try {
  mockStorage.reset();
  console.log('✅ Mock data reset successfully');
} catch (error) {
  console.error('❌ Error resetting mock data:', error);
  process.exit(1);
} 