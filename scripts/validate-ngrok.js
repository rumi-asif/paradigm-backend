#!/usr/bin/env node
const { execSync } = require('child_process');

try {
	execSync('ngrok version', { stdio: 'inherit' });
	console.log('Ngrok is installed. Example: ngrok http 3000');
} catch (e) {
	console.error('Ngrok not found. Install: npm install -g ngrok');
	process.exit(1);
} 