const { NoSQLClient } = require('oracle-nosqldb');

/**
 * Oracle NoSQL Cloud Database Schema
 * Defines all tables and their structures for the Paradigm app
 */

class OracleNoSQLSchema {
  constructor(client) {
    this.client = client;
  }

  /**
   * Create all tables for the Paradigm app
   */
  async createAllTables() {
    console.log('🔄 Creating Oracle NoSQL Cloud tables...');

    try {
      // Create tables in order (due to potential foreign key relationships)
      await this.createUsersTable();
      await this.createGroupsTable();
      await this.createSessionsTable();
      await this.createProjectsTable();
      await this.createChatsTable();
      await this.createKnowledgeBasesTable();
      await this.createInstructionsTable();
      await this.createFilesTable();
      await this.createHistoryTable();

      console.log('✅ All tables created successfully');
    } catch (error) {
      console.error('❌ Error creating tables:', error);
      throw error;
    }
  }

  /**
   * Create Users table
   */
  async createUsersTable() {
    const createTableDDL = `
      CREATE TABLE IF NOT EXISTS users (
        user_id STRING,
        email STRING,
        password_hash STRING,
        full_name STRING,
        role STRING,
        permission STRING,
        department STRING,
        status STRING,
        assigned_groups ARRAY(STRING),
        created_at TIMESTAMP,
        last_login TIMESTAMP,
        login_count INTEGER,
        failed_login_attempts INTEGER,
        account_locked_until TIMESTAMP,
        PRIMARY KEY (user_id)
      )
    `;

    try {
      await this.client.executeDDL(createTableDDL);
      console.log('✅ Users table created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Users table already exists');
      } else {
        throw error;
      }
    }
  }

  /**
   * Create Groups table
   */
  async createGroupsTable() {
    const createTableDDL = `
      CREATE TABLE IF NOT EXISTS groups (
        group_id STRING,
        group_name STRING,
        domain STRING,
        group_number INTEGER,
        status STRING,
        members ARRAY(JSON),
        created_at TIMESTAMP,
        project_count INTEGER,
        total_chats INTEGER,
        PRIMARY KEY (group_id)
      )
    `;

    try {
      await this.client.executeDDL(createTableDDL);
      console.log('✅ Groups table created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Groups table already exists');
      } else {
        throw error;
      }
    }
  }

  /**
   * Create Sessions table
   */
  async createSessionsTable() {
    const createTableDDL = `
      CREATE TABLE IF NOT EXISTS sessions (
        session_id STRING,
        user_id STRING,
        user_email STRING,
        user_role STRING,
        user_permission STRING,
        assigned_groups ARRAY(STRING),
        session_start TIMESTAMP,
        last_activity TIMESTAMP,
        expires_at TIMESTAMP,
        status STRING,
        login_ip STRING,
        user_agent STRING,
        jwt_token_hash STRING,
        PRIMARY KEY (session_id)
      )
    `;

    try {
      await this.client.executeDDL(createTableDDL);
      console.log('✅ Sessions table created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Sessions table already exists');
      } else {
        throw error;
      }
    }
  }

  /**
   * Create Projects table
   */
  async createProjectsTable() {
    const createTableDDL = `
      CREATE TABLE IF NOT EXISTS projects (
        project_id STRING,
        project_name STRING,
        description STRING,
        status STRING,
        priority STRING,
        assigned_group STRING,
        assigned_users ARRAY(STRING),
        created_by STRING,
        created_at TIMESTAMP,
        updated_at TIMESTAMP,
        due_date TIMESTAMP,
        tags ARRAY(STRING),
        metadata JSON,
        PRIMARY KEY (project_id)
      )
    `;

    try {
      await this.client.executeDDL(createTableDDL);
      console.log('✅ Projects table created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Projects table already exists');
      } else {
        throw error;
      }
    }
  }

  /**
   * Create Chats table
   */
  async createChatsTable() {
    const createTableDDL = `
      CREATE TABLE IF NOT EXISTS chats (
        chat_id STRING,
        project_id STRING,
        user_id STRING,
        title STRING,
        status STRING,
        created_at TIMESTAMP,
        updated_at TIMESTAMP,
        last_message_at TIMESTAMP,
        participants ARRAY(STRING),
        metadata JSON,
        PRIMARY KEY (chat_id)
      )
    `;

    try {
      await this.client.executeDDL(createTableDDL);
      console.log('✅ Chats table created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Chats table already exists');
      } else {
        throw error;
      }
    }
  }

  /**
   * Create Knowledge Bases table
   */
  async createKnowledgeBasesTable() {
    const createTableDDL = `
      CREATE TABLE IF NOT EXISTS knowledge_bases (
        kb_id STRING,
        name STRING,
        description STRING,
        type STRING,
        status STRING,
        created_by STRING,
        created_at TIMESTAMP,
        updated_at TIMESTAMP,
        content JSON,
        tags ARRAY(STRING),
        metadata JSON,
        PRIMARY KEY (kb_id)
      )
    `;

    try {
      await this.client.executeDDL(createTableDDL);
      console.log('✅ Knowledge Bases table created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Knowledge Bases table already exists');
      } else {
        throw error;
      }
    }
  }

  /**
   * Create Instructions table
   */
  async createInstructionsTable() {
    const createTableDDL = `
      CREATE TABLE IF NOT EXISTS instructions (
        instruction_id STRING,
        title STRING,
        content STRING,
        type STRING,
        category STRING,
        status STRING,
        created_by STRING,
        created_at TIMESTAMP,
        updated_at TIMESTAMP,
        version INTEGER,
        tags ARRAY(STRING),
        metadata JSON,
        PRIMARY KEY (instruction_id)
      )
    `;

    try {
      await this.client.executeDDL(createTableDDL);
      console.log('✅ Instructions table created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Instructions table already exists');
      } else {
        throw error;
      }
    }
  }

  /**
   * Create Files table
   */
  async createFilesTable() {
    const createTableDDL = `
      CREATE TABLE IF NOT EXISTS files (
        file_id STRING,
        filename STRING,
        original_name STRING,
        mime_type STRING,
        size INTEGER,
        uploaded_by STRING,
        uploaded_at TIMESTAMP,
        status STRING,
        storage_path STRING,
        metadata JSON,
        tags ARRAY(STRING),
        PRIMARY KEY (file_id)
      )
    `;

    try {
      await this.client.executeDDL(createTableDDL);
      console.log('✅ Files table created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Files table already exists');
      } else {
        throw error;
      }
    }
  }

  /**
   * Create History table
   */
  async createHistoryTable() {
    const createTableDDL = `
      CREATE TABLE IF NOT EXISTS history (
        history_id STRING,
        entity_type STRING,
        entity_id STRING,
        action STRING,
        user_id STRING,
        timestamp TIMESTAMP,
        old_values JSON,
        new_values JSON,
        metadata JSON,
        PRIMARY KEY (history_id)
      )
    `;

    try {
      await this.client.executeDDL(createTableDDL);
      console.log('✅ History table created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ History table already exists');
      } else {
        throw error;
      }
    }
  }

  /**
   * Drop all tables (for testing/reset)
   */
  async dropAllTables() {
    console.log('🔄 Dropping all Oracle NoSQL Cloud tables...');

    const tables = [
      'history', 'files', 'instructions', 'knowledge_bases', 
      'chats', 'projects', 'sessions', 'groups', 'users'
    ];

    for (const table of tables) {
      try {
        await this.client.executeDDL(`DROP TABLE IF EXISTS ${table}`);
        console.log(`✅ Dropped table: ${table}`);
      } catch (error) {
        console.log(`ℹ️ Table ${table} not found or already dropped`);
      }
    }

    console.log('✅ All tables dropped');
  }

  /**
   * Get table information
   */
  async getTableInfo(tableName) {
    try {
      const result = await this.client.executeDDL(`DESCRIBE ${tableName}`);
      return result;
    } catch (error) {
      console.error(`❌ Error getting table info for ${tableName}:`, error.message);
      return null;
    }
  }

  /**
   * List all tables
   */
  async listTables() {
    try {
      const result = await this.client.executeDDL('SHOW TABLES');
      return result;
    } catch (error) {
      console.error('❌ Error listing tables:', error.message);
      return [];
    }
  }
}

module.exports = OracleNoSQLSchema;
