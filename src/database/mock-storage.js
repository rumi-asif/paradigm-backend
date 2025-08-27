const fs = require('fs');
const path = require('path');

/**
 * Simple file-based storage for development
 * This ensures data persists between Next.js API calls
 */

class MockStorage {
  constructor() {
    this.dataPath = path.join(process.cwd(), 'data', 'mock-storage.json');
    this.data = {
      users: [],
      sessions: [],
      groups: [],
      projects: [],
      knowledgeBases: [],
      instructions: [],
      chats: [],
      files: [],
      histories: []
    };
    this.ensureDataFile();
    this.loadData();
  }

  ensureDataFile() {
    const dataDir = path.dirname(this.dataPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    if (!fs.existsSync(this.dataPath)) {
      fs.writeFileSync(this.dataPath, JSON.stringify(this.data, null, 2));
    }
  }

  loadData() {
    try {
      if (fs.existsSync(this.dataPath)) {
        const fileContent = fs.readFileSync(this.dataPath, 'utf8');
        this.data = JSON.parse(fileContent);
        console.log(`📊 Loaded data: ${this.data.users.length} users, ${this.data.sessions.length} sessions, ${this.data.groups.length} groups, ${this.data.projects.length} projects, ${this.data.knowledgeBases.length} KBs, ${this.data.instructions.length} instructions, ${this.data.chats.length} chats, ${this.data.files.length} files, ${this.data.histories.length} histories`);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  saveData() {
    try {
      fs.writeFileSync(this.dataPath, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  getUsers() {
    this.loadData(); // Reload data every time
    return this.data.users;
  }

  getSessions() {
    this.loadData(); // Reload data every time
    return this.data.sessions;
  }

  getGroups() {
    this.loadData(); // Reload data every time
    return this.data.groups;
  }

  addUser(user) {
    this.loadData(); // Reload data before adding
    this.data.users.push(user);
    this.saveData();
  }

  addSession(session) {
    this.loadData(); // Reload data before adding
    // Remove existing session for same user
    this.data.sessions = this.data.sessions.filter(s => s.user_id !== session.user_id);
    
    // Add new session
    this.data.sessions.push(session);
    this.saveData();
    console.log(`✅ Session added: ${session.session_id}, Total sessions: ${this.data.sessions.length}`);
  }

  addGroup(group) {
    this.loadData(); // Reload data before adding
    this.data.groups.push(group);
    this.saveData();
  }

  getSessionById(sessionId) {
    this.loadData(); // Reload data every time
    return this.data.sessions.find(s => s.session_id === sessionId) || null;
  }

  updateSession(sessionId, updates) {
    this.loadData(); // Reload data before updating
    const sessionIndex = this.data.sessions.findIndex(s => s.session_id === sessionId);
    if (sessionIndex !== -1) {
      this.data.sessions[sessionIndex] = { ...this.data.sessions[sessionIndex], ...updates };
      this.saveData();
      console.log(`✅ Session updated: ${sessionId}`);
    }
  }

  getUserByEmail(email) {
    this.loadData(); // Reload data every time
    return this.data.users.find(u => u.email === email) || null;
  }

  getUserById(userId) {
    this.loadData(); // Reload data every time
    return this.data.users.find(u => u.user_id === userId) || null;
  }

  getGroupById(groupId) {
    this.loadData(); // Reload data every time
    return this.data.groups.find(g => g.group_id === groupId) || null;
  }

  initializeWithTestData(testUsers, testGroups) {
    this.data.users = [...testUsers];
    this.data.groups = [...testGroups];
    this.data.sessions = [];
    this.saveData();
    console.log('✅ Mock storage initialized with test data');
  }

  reset() {
    this.data = {
      users: [],
      sessions: [],
      groups: [],
      projects: [],
      knowledgeBases: [],
      instructions: [],
      chats: [],
      files: [],
      histories: []
    };
    this.saveData();
    console.log('✅ Mock storage reset');
  }

  // Green Services data methods
  getProjects() {
    this.loadData();
    return this.data.projects;
  }

  saveProjects(projects) {
    this.loadData();
    this.data.projects = projects;
    this.saveData();
  }

  getKnowledgeBases() {
    this.loadData();
    return this.data.knowledgeBases;
  }

  saveKnowledgeBases(knowledgeBases) {
    this.loadData();
    this.data.knowledgeBases = knowledgeBases;
    this.saveData();
  }

  getInstructions() {
    this.loadData();
    return this.data.instructions;
  }

  saveInstructions(instructions) {
    this.loadData();
    this.data.instructions = instructions;
    this.saveData();
  }

  getChats() {
    this.loadData();
    return this.data.chats;
  }

  saveChats(chats) {
    this.loadData();
    this.data.chats = chats;
    this.saveData();
  }

  getFiles() {
    this.loadData();
    return this.data.files;
  }

  saveFiles(files) {
    this.loadData();
    this.data.files = files;
    this.saveData();
  }

  getHistories() {
    this.loadData();
    return this.data.histories;
  }

  saveHistories(histories) {
    this.loadData();
    this.data.histories = histories;
    this.saveData();
  }

  getStats() {
    this.loadData(); // Reload data every time
    return {
      users: this.data.users.length,
      sessions: this.data.sessions.length,
      groups: this.data.groups.length,
      projects: this.data.projects.length,
      knowledgeBases: this.data.knowledgeBases.length,
      instructions: this.data.instructions.length,
      chats: this.data.chats.length,
      files: this.data.files.length,
      histories: this.data.histories.length
    };
  }
}

// Create singleton instance
const mockStorage = new MockStorage();

module.exports = mockStorage;
