// Paradigm Backend Environment Configuration
const config = {
  // Server Configuration
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 3000,
  
  // JWT Configuration
  JWT_SECRET: process.env.JWT_SECRET || 'paradigm-super-secret-jwt-key-change-in-production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  
  // Security Configuration
  BCRYPT_ROUNDS: 10,
  RATE_LIMIT_MAX_ATTEMPTS: 5,
  RATE_LIMIT_LOCKOUT_DURATION: 60 * 60 * 1000, // 1 hour in milliseconds
  
  // CORS Configuration
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  
  // File Upload Configuration
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain'],
  
  // Session Configuration
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  
  // N8N Integration
  N8N_WEBHOOK_URL: process.env.N8N_WEBHOOK_URL || 'https://your-n8n-instance.com/webhook/paradigm',
  N8N_API_KEY: process.env.N8N_API_KEY || 'your-n8n-api-key',
  
  // Anthropic AI Integration
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || 'your-anthropic-api-key',
  ANTHROPIC_MODEL: process.env.ANTHROPIC_MODEL || 'claude-3-sonnet-20240229',
  
  // MCP (Model Context Protocol) Configuration
  MCP_SERVER_URL: process.env.MCP_SERVER_URL || 'http://localhost:3002',
  MCP_API_KEY: process.env.MCP_API_KEY || 'your-mcp-api-key',
  
  // Test Users for Development
  TEST_USERS: [
    {
      user_id: 'PGM-346789/AY',
      email: 'amit.yadav@elementzerolabs.com',
      password: 'SecurePass123',
      role: 'admin',
      assigned_groups: ['DGP/1-893267/MK', 'DGP/2-891316/MK', 'DGP/3-891134/MK']
    },
    {
      user_id: 'PGM-344722/MK',
      email: 'mikeal@electricoctopus.agency',
      password: 'AdminPass456',
      role: 'super_admin',
      assigned_groups: ['DGP/1-893267/MK', 'DGP/2-891316/MK', 'DGP/3-891134/MK']
    },
    {
      user_id: 'PGM-349877/AB',
      email: 'amir@apostlefund.xyz',
      password: 'TeamPass789',
      role: 'team',
      assigned_groups: ['DGP/1-893267/MK']
    }
  ],
  
  // Test Groups for Development
  TEST_GROUPS: [
    {
      group_id: 'DGP/1-893267/MK',
      group_name: 'Paradigm/Dev-Group-1',
      domain: 'technical',
      group_number: 1,
      status: 'active',
      members: [
        {
          user_id: 'PGM-346789/AY',
          role: 'admin',
          added_at: '2025-01-01T00:00:00Z'
        }
      ],
      created_at: '2025-01-01T00:00:00Z',
      project_count: 0,
      total_chats: 0
    },
    {
      group_id: 'DGP/2-891316/MK',
      group_name: 'Paradigm/Dev-Group-2',
      domain: 'technical',
      group_number: 2,
      status: 'active',
      members: [],
      created_at: '2025-01-01T00:00:00Z',
      project_count: 0,
      total_chats: 0
    },
    {
      group_id: 'DGP/3-891134/MK',
      group_name: 'Paradigm/Dev-Group-3',
      domain: 'technical',
      group_number: 3,
      status: 'active',
      members: [],
      created_at: '2025-01-01T00:00:00Z',
      project_count: 0,
      total_chats: 0
    }
  ]
};

module.exports = config; 