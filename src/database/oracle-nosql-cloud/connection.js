const { NoSQLClient } = require('oracle-nosqldb');
const fs = require('fs');
const path = require('path');

/**
 * Oracle NoSQL Cloud Database Connection
 * For production use with Oracle Cloud Infrastructure
 */

class OracleNoSQLCloudConnection {
  constructor() {
    this.client = null;
    this.isConnected = false;
    this.config = this.loadConfig();
  }

  /**
   * Load configuration from environment variables
   */
  loadConfig() {
    return {
      endpoint: process.env.ORACLE_NOSQL_ENDPOINT,
      compartmentId: process.env.ORACLE_COMPARTMENT_ID,
      auth: {
        type: 'api_key',
        keyId: process.env.ORACLE_API_KEY_ID,
        privateKey: process.env.ORACLE_PRIVATE_KEY_PATH ? 
          fs.readFileSync(process.env.ORACLE_PRIVATE_KEY_PATH, 'utf8') : 
          process.env.ORACLE_PRIVATE_KEY,
        fingerprint: process.env.ORACLE_FINGERPRINT,
        tenancyId: process.env.ORACLE_TENANCY_ID,
        userId: process.env.ORACLE_USER_ID
      }
    };
  }

  /**
   * Connect to Oracle NoSQL Cloud
   */
  async connect() {
    try {
      if (this.isConnected) {
        console.log('✅ Already connected to Oracle NoSQL Cloud');
        return true;
      }

      console.log('🔄 Connecting to Oracle NoSQL Cloud...');

      // Validate configuration
      if (!this.validateConfig()) {
        throw new Error('Invalid Oracle NoSQL configuration');
      }

      // Create client
      this.client = new NoSQLClient({
        region: this.extractRegionFromEndpoint(this.config.endpoint),
        auth: this.config.auth
      });

      // Test connection
      await this.testConnection();
      
      this.isConnected = true;
      console.log('✅ Connected to Oracle NoSQL Cloud successfully');
      
      return true;
    } catch (error) {
      console.error('❌ Failed to connect to Oracle NoSQL Cloud:', error.message);
      this.isConnected = false;
      throw error;
    }
  }

  /**
   * Validate configuration
   */
  validateConfig() {
    const required = [
      'endpoint', 'compartmentId', 'auth.keyId', 
      'auth.privateKey', 'auth.fingerprint', 
      'auth.tenancyId', 'auth.userId'
    ];

    for (const field of required) {
      const value = field.split('.').reduce((obj, key) => obj?.[key], this.config);
      if (!value) {
        console.error(`❌ Missing required configuration: ${field}`);
        return false;
      }
    }

    return true;
  }

  /**
   * Extract region from endpoint
   */
  extractRegionFromEndpoint(endpoint) {
    // Example: https://abc123.us-ashburn-1.nosql.oci.oraclecloud.com
    const match = endpoint.match(/\.([a-z]+-[a-z]+-\d+)\./);
    return match ? match[1] : 'us-ashburn-1'; // Default fallback
  }

  /**
   * Test connection by executing a simple query
   */
  async testConnection() {
    try {
      const result = await this.client.query('SELECT 1 FROM DUAL');
      console.log('🔍 Connection test successful');
    } catch (error) {
      throw new Error(`Connection test failed: ${error.message}`);
    }
  }

  /**
   * Disconnect from database
   */
  async disconnect() {
    try {
      if (this.client) {
        await this.client.close();
        this.client = null;
        this.isConnected = false;
        console.log('✅ Disconnected from Oracle NoSQL Cloud');
      }
    } catch (error) {
      console.error('❌ Error disconnecting:', error.message);
    }
  }

  /**
   * Check connection status
   */
  isConnected() {
    return this.isConnected;
  }

  /**
   * Get client instance
   */
  getClient() {
    if (!this.isConnected) {
      throw new Error('Not connected to Oracle NoSQL Cloud');
    }
    return this.client;
  }

  /**
   * Health check
   */
  async healthCheck() {
    try {
      if (!this.isConnected) {
        return {
          status: 'unhealthy',
          database: 'oracle-nosql-cloud',
          connected: false,
          error: 'Not connected',
          timestamp: new Date().toISOString()
        };
      }

      // Test with a simple query
      await this.testConnection();
      
      return {
        status: 'healthy',
        database: 'oracle-nosql-cloud',
        connected: true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'error',
        database: 'oracle-nosql-cloud',
        connected: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
}

// Create singleton instance
const oracleNoSQLCloudConnection = new OracleNoSQLCloudConnection();

module.exports = oracleNoSQLCloudConnection;
