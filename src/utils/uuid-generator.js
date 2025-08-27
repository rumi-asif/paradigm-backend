const { v4: uuidv4 } = require('uuid');
const moment = require('moment');

/**
 * System ID Generator for Paradigm App
 * Follows exact patterns specified in the development plan
 */

class SystemIdGenerator {
  constructor() {
    this.idCounters = {
      user: 346789,
      group: 893267,
      project: 936921,
      chat: 766081,
      kb: 360199,
      instruction: 278091,
      file: 100000,
      history: 200000
    };
  }

  /**
   * Generate User ID: PGM-{6digits}/{initials}
   * Example: PGM-346789/AY
   */
  generateUserId(fullName) {
    const initials = this.getInitials(fullName);
    const serial = this.getNextSerial('user');
    return `PGM-${serial}/${initials}`;
  }

  /**
   * Generate Group ID: DGP/{groupNum}-{6digits}/{creator}
   * Example: DGP/1-893267/MK
   */
  generateGroupId(groupNumber, creatorInitials) {
    const serial = this.getNextSerial('group');
    return `DGP/${groupNumber}-${serial}/${creatorInitials}`;
  }

  /**
   * Generate Project ID: PRJ-{6digits}/DGP-{groupNum}/{user}
   * Example: PRJ-936921/DGP-1/AY
   */
  generateProjectId(groupNumber, userInitials) {
    const serial = this.getNextSerial('project');
    return `PRJ-${serial}/DGP-${groupNumber}/${userInitials}`;
  }

  /**
   * Generate Group Chat ID: cha-{6digits}/DGP-{groupNum}/{user}
   * Example: cha-766081/DGP-1/AY
   */
  generateGroupChatId(groupNumber, userInitials) {
    const serial = this.getNextSerial('chat');
    return `cha-${serial}/DGP-${groupNumber}/${userInitials}`;
  }

  /**
   * Generate Project Chat ID: cha-{6digits}/PRJ-{projectSerial}/DGP-{groupNum}/{user}
   * Example: cha-518091/PRJ-936921/DGP-1/AY
   */
  generateProjectChatId(projectSerial, groupNumber, userInitials) {
    const serial = this.getNextSerial('chat');
    return `cha-${serial}/PRJ-${projectSerial}/DGP-${groupNumber}/${userInitials}`;
  }

  /**
   * Generate Chat ID (generic method that determines type)
   * Example: cha-766081/DGP-1/AY (group) or cha-518091/PRJ-936921/DGP-1/AY (project)
   */
  generateChatId(chatType, identifier, userInitials) {
    if (chatType === 'group') {
      return this.generateGroupChatId(identifier, userInitials);
    } else if (chatType === 'project') {
      return this.generateProjectChatId(identifier, userInitials);
    }
    throw new Error('Invalid chat type. Must be "group" or "project"');
  }

  /**
   * Generate Knowledge Base ID: kwb-{6digits}/PRJ-{projectSerial}/DGP-{groupNum}/{user}
   * Example: kwb-360199/PRJ-939771/DGP-3/AY
   */
  generateKnowledgeBaseId(projectSerial, groupNumber, userInitials) {
    const serial = this.getNextSerial('kb');
    return `kwb-${serial}/PRJ-${projectSerial}/DGP-${groupNumber}/${userInitials}`;
  }

  /**
   * Generate KB ID (alias for generateKnowledgeBaseId)
   */
  generateKBId(projectSerial, userInitials) {
    // Extract group number from project ID if it's a full project ID
    let groupNumber = 1; // Default
    if (projectSerial.includes('DGP-')) {
      const match = projectSerial.match(/DGP-(\d+)/);
      if (match) {
        groupNumber = match[1];
      }
    }
    return this.generateKnowledgeBaseId(projectSerial, groupNumber, userInitials);
  }

  /**
   * Generate Instruction ID: INN-{6digits}/kwb-{kbSerial}/PRJ-{projectSerial}/DGP-{groupNum}/{user}
   * Example: INN-278091/kwb-360199/PRJ-939771/DGP-3/AB
   */
  generateInstructionId(kbSerial, projectSerial, groupNumber, userInitials) {
    const serial = this.getNextSerial('instruction');
    return `INN-${serial}/kwb-${kbSerial}/PRJ-${projectSerial}/DGP-${groupNumber}/${userInitials}`;
  }

  /**
   * Generate File ID for Group Chat: fup-cha-{chatSerial}/DGP-{groupNum}/{userInitials}
   * Example: fup-cha-766081/DGP-1/AY
   */
  generateGroupChatFileId(chatSerial, groupNumber, userInitials) {
    return `fup-cha-${chatSerial}/DGP-${groupNumber}/${userInitials}`;
  }

  /**
   * Generate File ID for Project Chat: fup-cha-{chatSerial}/PRJ-{projectSerial}/DGP-{groupNum}/{userInitials}
   * Example: fup-cha-518091/PRJ-936921/DGP-1/AY
   */
  generateProjectChatFileId(chatSerial, projectSerial, groupNumber, userInitials) {
    return `fup-cha-${chatSerial}/PRJ-${projectSerial}/DGP-${groupNumber}/${userInitials}`;
  }

  /**
   * Generate File ID (generic method that determines type)
   */
  generateFileId(chatId, chatType, userInitials) {
    // Extract chat serial from chat ID
    const chatSerialMatch = chatId.match(/cha-(\d+)/);
    if (!chatSerialMatch) {
      throw new Error('Invalid chat ID format');
    }
    
    const chatSerial = chatSerialMatch[1];
    
    if (chatType === 'group') {
      // Extract group number from chat ID
      const groupMatch = chatId.match(/DGP-(\d+)/);
      const groupNumber = groupMatch ? groupMatch[1] : 1;
      return this.generateGroupChatFileId(chatSerial, groupNumber, userInitials);
    } else if (chatType === 'project') {
      // Extract project serial from chat ID
      const projectMatch = chatId.match(/PRJ-(\d+)/);
      if (!projectMatch) {
        throw new Error('Project chat ID must contain project serial');
      }
      const projectSerial = projectMatch[1];
      
      // Extract group number from chat ID
      const groupMatch = chatId.match(/DGP-(\d+)/);
      const groupNumber = groupMatch ? groupMatch[1] : 1;
      return this.generateProjectChatFileId(chatSerial, projectSerial, groupNumber, userInitials);
    }
    
    throw new Error('Invalid chat type. Must be "group" or "project"');
  }

  /**
   * Generate Chat History ID: his-{6digits}/cha-{chatSerial}/DGP-{groupNum}/{user}
   * Example: his-XX1234/cha-766081/DGP-1/AY
   */
  generateChatHistoryId(chatSerial, groupNumber, userInitials) {
    const serial = this.getNextSerial('history');
    return `his-${serial}/cha-${chatSerial}/DGP-${groupNumber}/${userInitials}`;
  }

  /**
   * Generate Project Chat History ID: his-{6digits}/cha-{chatSerial}/PRJ-{projectSerial}/DGP-{groupNum}/{user}
   * Example: his-XX9012/cha-518091/PRJ-936921/DGP-1/AY
   */
  generateProjectChatHistoryId(chatSerial, projectSerial, groupNumber, userInitials) {
    const serial = this.getNextSerial('history');
    return `his-${serial}/cha-${chatSerial}/PRJ-${projectSerial}/DGP-${groupNumber}/${userInitials}`;
  }

  /**
   * Generate History ID (generic method that determines type)
   */
  generateHistoryId(chatId, userInitials) {
    // Extract chat serial from chat ID
    const chatSerialMatch = chatId.match(/cha-(\d+)/);
    if (!chatSerialMatch) {
      throw new Error('Invalid chat ID format');
    }
    
    const chatSerial = chatSerialMatch[1];
    
    // Check if it's a project chat
    if (chatId.includes('PRJ-')) {
      // Extract project serial from chat ID
      const projectMatch = chatId.match(/PRJ-(\d+)/);
      if (!projectMatch) {
        throw new Error('Project chat ID must contain project serial');
      }
      const projectSerial = projectMatch[1];
      
      // Extract group number from chat ID
      const groupMatch = chatId.match(/DGP-(\d+)/);
      const groupNumber = groupMatch ? groupMatch[1] : 1;
      return this.generateProjectChatHistoryId(chatSerial, projectSerial, groupNumber, userInitials);
    } else {
      // It's a group chat
      const groupMatch = chatId.match(/DGP-(\d+)/);
      const groupNumber = groupMatch ? groupMatch[1] : 1;
      return this.generateChatHistoryId(chatSerial, groupNumber, userInitials);
    }
  }

  /**
   * Generate Session ID: sess-{6digits}/{userInitials}
   * Example: sess-341234/AY
   */
  generateSessionId(userInitials) {
    const serial = this.getNextSerial('session');
    return `sess-${serial}/${userInitials}`;
  }

  /**
   * Generate Project ID (alias for generateProjectId)
   */
  generateProjectIdFromGroupId(groupId, userInitials) {
    // Extract group number from group ID
    let groupNumber = 1; // Default
    if (groupId.includes('DGP-')) {
      const match = groupId.match(/DGP-(\d+)/);
      if (match) {
        groupNumber = match[1];
      }
    }
    return this.generateProjectId(groupNumber, userInitials);
  }

  /**
   * Extract initials from full name
   */
  getInitials(fullName) {
    if (!fullName) return 'XX';
    return fullName
      .split(' ')
      .map(name => name.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  }

  /**
   * Get next serial number for ID type
   */
  getNextSerial(type) {
    if (!this.idCounters[type]) {
      this.idCounters[type] = 100000;
    }
    return this.idCounters[type]++;
  }

  /**
   * Extract serial number from existing ID
   */
  extractSerial(id, type) {
    const patterns = {
      user: /PGM-(\d+)\//,
      group: /DGP\/\d+-(\d+)\//,
      project: /PRJ-(\d+)\//,
      chat: /cha-(\d+)\//,
      kb: /kwb-(\d+)\//,
      instruction: /INN-(\d+)\//,
      file: /fup-cha-(\d+)\//,
      history: /his-(\d+)\//
    };

    const pattern = patterns[type];
    if (!pattern) return null;

    const match = id.match(pattern);
    return match ? parseInt(match[1]) : null;
  }

  /**
   * Validate ID format
   */
  validateId(id, type) {
    const patterns = {
      user: /^PGM-\d{6}\/[A-Z]{2}$/,
      group: /^DGP\/\d-\d{6}\/[A-Z]{2}$/,
      project: /^PRJ-\d{6}\/DGP-\d\/[A-Z]{2}$/,
      groupChat: /^cha-\d{6}\/DGP-\d\/[A-Z]{2}$/,
      projectChat: /^cha-\d{6}\/PRJ-\d{6}\/DGP-\d\/[A-Z]{2}$/,
      kb: /^kwb-\d{6}\/PRJ-\d{6}\/DGP-\d\/[A-Z]{2}$/,
      instruction: /^INN-\d{6}\/kwb-\d{6}\/PRJ-\d{6}\/DGP-\d\/[A-Z]{2}$/,
      groupFile: /^fup-cha-\d{6}\/DGP-\d\/[A-Z]{2}$/,
      projectFile: /^fup-cha-\d{6}\/PRJ-\d{6}\/DGP-\d\/[A-Z]{2}$/,
      session: /^sess-\d{6}\/[A-Z]{2}$/
    };

    const pattern = patterns[type];
    return pattern ? pattern.test(id) : false;
  }

  /**
   * Generate timestamp for created_at/updated_at fields
   */
  generateTimestamp() {
    return moment().utc().format('YYYY-MM-DDTHH:mm:ss[Z]');
  }

  /**
   * Generate UUID for internal use
   */
  generateUUID() {
    return uuidv4();
  }
}

// Create singleton instance
const systemIdGenerator = new SystemIdGenerator();

module.exports = systemIdGenerator; 