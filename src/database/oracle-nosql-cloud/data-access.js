const { NoSQLClient } = require('oracle-nosqldb');
const systemIdGenerator = require('../../utils/uuid-generator');

/**
 * Oracle NoSQL Cloud Data Access Layer
 * Provides CRUD operations for all entities
 */

class OracleNoSQLDataAccess {
  constructor(client) {
    this.client = client;
  }

  // ==================== USERS ====================

  /**
   * Create a new user
   */
  async createUser(userData) {
    const user = {
      user_id: userData.user_id || systemIdGenerator.generateUserId(userData.email),
      email: userData.email,
      password_hash: userData.password_hash,
      full_name: userData.full_name,
      role: userData.role,
      permission: userData.permission,
      department: userData.department || 'Automation Engineer',
      status: 'active',
      assigned_groups: userData.assigned_groups || [],
      created_at: systemIdGenerator.generateTimestamp(),
      last_login: null,
      login_count: 0,
      failed_login_attempts: 0,
      account_locked_until: null
    };

    try {
      await this.client.put('users', user);
      console.log(`✅ User created: ${user.user_id}`);
      return user;
    } catch (error) {
      console.error('❌ Error creating user:', error.message);
      throw error;
    }
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email) {
    try {
      const query = 'SELECT * FROM users WHERE email = ?';
      const result = await this.client.query(query, [email]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('❌ Error getting user by email:', error.message);
      return null;
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId) {
    try {
      const query = 'SELECT * FROM users WHERE user_id = ?';
      const result = await this.client.query(query, [userId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('❌ Error getting user by ID:', error.message);
      return null;
    }
  }

  /**
   * Update user
   */
  async updateUser(userId, updates) {
    try {
      const user = await this.getUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const updatedUser = { ...user, ...updates, updated_at: systemIdGenerator.generateTimestamp() };
      await this.client.put('users', updatedUser);
      
      console.log(`✅ User updated: ${userId}`);
      return updatedUser;
    } catch (error) {
      console.error('❌ Error updating user:', error.message);
      throw error;
    }
  }

  /**
   * Get all users
   */
  async getAllUsers() {
    try {
      const query = 'SELECT * FROM users';
      const result = await this.client.query(query);
      return result.rows;
    } catch (error) {
      console.error('❌ Error getting all users:', error.message);
      return [];
    }
  }

  // ==================== SESSIONS ====================

  /**
   * Create a new session
   */
  async createSession(sessionData) {
    const session = {
      session_id: sessionData.session_id || systemIdGenerator.generateSessionId('XX'),
      user_id: sessionData.user_id,
      user_email: sessionData.user_email,
      user_role: sessionData.user_role,
      user_permission: sessionData.user_permission,
      assigned_groups: sessionData.assigned_groups || [],
      session_start: sessionData.session_start || systemIdGenerator.generateTimestamp(),
      last_activity: sessionData.last_activity || systemIdGenerator.generateTimestamp(),
      expires_at: sessionData.expires_at,
      status: 'active',
      login_ip: sessionData.login_ip || '0.0.0.0',
      user_agent: sessionData.user_agent || '',
      jwt_token_hash: sessionData.jwt_token_hash
    };

    try {
      // Remove existing session for same user
      await this.deleteSessionByUserId(sessionData.user_id);
      
      // Create new session
      await this.client.put('sessions', session);
      console.log(`✅ Session created: ${session.session_id}`);
      return session;
    } catch (error) {
      console.error('❌ Error creating session:', error.message);
      throw error;
    }
  }

  /**
   * Get session by ID
   */
  async getSessionById(sessionId) {
    try {
      const query = 'SELECT * FROM sessions WHERE session_id = ?';
      const result = await this.client.query(query, [sessionId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('❌ Error getting session by ID:', error.message);
      return null;
    }
  }

  /**
   * Update session
   */
  async updateSession(sessionId, updates) {
    try {
      const session = await this.getSessionById(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      const updatedSession = { ...session, ...updates };
      await this.client.put('sessions', updatedSession);
      
      console.log(`✅ Session updated: ${sessionId}`);
      return updatedSession;
    } catch (error) {
      console.error('❌ Error updating session:', error.message);
      throw error;
    }
  }

  /**
   * Delete session by user ID
   */
  async deleteSessionByUserId(userId) {
    try {
      const query = 'DELETE FROM sessions WHERE user_id = ?';
      await this.client.query(query, [userId]);
      console.log(`✅ Sessions deleted for user: ${userId}`);
    } catch (error) {
      console.error('❌ Error deleting sessions for user:', error.message);
    }
  }

  /**
   * Get all sessions
   */
  async getAllSessions() {
    try {
      const query = 'SELECT * FROM sessions';
      const result = await this.client.query(query);
      return result.rows;
    } catch (error) {
      console.error('❌ Error getting all sessions:', error.message);
      return [];
    }
  }

  // ==================== GROUPS ====================

  /**
   * Create a new group
   */
  async createGroup(groupData) {
    const group = {
      group_id: groupData.group_id || systemIdGenerator.generateGroupId('MK'),
      group_name: groupData.group_name,
      domain: groupData.domain || 'technical',
      group_number: groupData.group_number,
      status: 'active',
      members: groupData.members || [],
      created_at: groupData.created_at || systemIdGenerator.generateTimestamp(),
      project_count: 0,
      total_chats: 0
    };

    try {
      await this.client.put('groups', group);
      console.log(`✅ Group created: ${group.group_id}`);
      return group;
    } catch (error) {
      console.error('❌ Error creating group:', error.message);
      throw error;
    }
  }

  /**
   * Get group by ID
   */
  async getGroupById(groupId) {
    try {
      const query = 'SELECT * FROM groups WHERE group_id = ?';
      const result = await this.client.query(query, [groupId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('❌ Error getting group by ID:', error.message);
      return null;
    }
  }

  /**
   * Get all groups
   */
  async getAllGroups() {
    try {
      const query = 'SELECT * FROM groups';
      const result = await this.client.query(query);
      return result.rows;
    } catch (error) {
      console.error('❌ Error getting all groups:', error.message);
      return [];
    }
  }

  // ==================== PROJECTS ====================

  /**
   * Create a new project
   */
  async createProject(projectData) {
    const project = {
      project_id: projectData.project_id || systemIdGenerator.generateProjectId('PRJ'),
      project_name: projectData.project_name,
      description: projectData.description,
      status: projectData.status || 'active',
      priority: projectData.priority || 'medium',
      assigned_group: projectData.assigned_group,
      assigned_users: projectData.assigned_users || [],
      created_by: projectData.created_by,
      created_at: systemIdGenerator.generateTimestamp(),
      updated_at: systemIdGenerator.generateTimestamp(),
      due_date: projectData.due_date,
      tags: projectData.tags || [],
      metadata: projectData.metadata || {}
    };

    try {
      await this.client.put('projects', project);
      console.log(`✅ Project created: ${project.project_id}`);
      return project;
    } catch (error) {
      console.error('❌ Error creating project:', error.message);
      throw error;
    }
  }

  /**
   * Get project by ID
   */
  async getProjectById(projectId) {
    try {
      const query = 'SELECT * FROM projects WHERE project_id = ?';
      const result = await this.client.query(query, [projectId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('❌ Error getting project by ID:', error.message);
      return null;
    }
  }

  /**
   * Get projects by group
   */
  async getProjectsByGroup(groupId) {
    try {
      const query = 'SELECT * FROM projects WHERE assigned_group = ?';
      const result = await this.client.query(query, [groupId]);
      return result.rows;
    } catch (error) {
      console.error('❌ Error getting projects by group:', error.message);
      return [];
    }
  }

  // ==================== CHATS ====================

  /**
   * Create a new chat
   */
  async createChat(chatData) {
    const chat = {
      chat_id: chatData.chat_id || systemIdGenerator.generateChatId('cha'),
      project_id: chatData.project_id,
      user_id: chatData.user_id,
      title: chatData.title,
      status: 'active',
      created_at: systemIdGenerator.generateTimestamp(),
      updated_at: systemIdGenerator.generateTimestamp(),
      last_message_at: systemIdGenerator.generateTimestamp(),
      participants: chatData.participants || [chatData.user_id],
      metadata: chatData.metadata || {}
    };

    try {
      await this.client.put('chats', chat);
      console.log(`✅ Chat created: ${chat.chat_id}`);
      return chat;
    } catch (error) {
      console.error('❌ Error creating chat:', error.message);
      throw error;
    }
  }

  /**
   * Get chat by ID
   */
  async getChatById(chatId) {
    try {
      const query = 'SELECT * FROM chats WHERE chat_id = ?';
      const result = await this.client.query(query, [chatId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('❌ Error getting chat by ID:', error.message);
      return null;
    }
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Execute custom query
   */
  async executeQuery(query, params = []) {
    try {
      const result = await this.client.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('❌ Error executing query:', error.message);
      throw error;
    }
  }

  /**
   * Get database statistics
   */
  async getDatabaseStats() {
    try {
      const stats = {};
      
      // Get counts for each table
      const tables = ['users', 'sessions', 'groups', 'projects', 'chats'];
      
      for (const table of tables) {
        try {
          const result = await this.client.query(`SELECT COUNT(*) as count FROM ${table}`);
          stats[table] = result.rows[0]?.count || 0;
        } catch (error) {
          stats[table] = 0;
        }
      }
      
      return stats;
    } catch (error) {
      console.error('❌ Error getting database stats:', error.message);
      return {};
    }
  }
}

module.exports = OracleNoSQLDataAccess;
