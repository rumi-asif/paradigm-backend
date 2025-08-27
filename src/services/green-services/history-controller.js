const { SystemIdGenerator } = require('../../utils/uuid-generator');
const mockStorage = require('../../database/mock-storage');

class HistoryController {
    constructor() {
        this.systemIdGenerator = new SystemIdGenerator();
    }

    // API #11: Save group chat history
    async createGroupChatHistory(req, res) {
        try {
            const { chat_id, user_message, ai_response, processing_time } = req.body;
            const user_id = req.user?.user_id;

            if (!chat_id || !user_message || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: chat_id, user_message, or user_id'
                });
            }

            // Validate chat exists
            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id && c.chat_type === 'group');
            
            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Group chat not found'
                });
            }

            // Check if user has access to this chat
            if (chat.user_id !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this chat'
                });
            }

            // Generate unique history ID
            const historyId = this.systemIdGenerator.generateHistoryId(chat_id, this.systemIdGenerator.getInitials(req.user?.full_name || 'XX'));
            
            // Create chat history record
            const chatHistory = {
                history_id: historyId,
                chat_id: chat_id,
                chat_type: 'group',
                group_id: chat.group_id,
                project_id: null,
                user_id: user_id,
                user_message: user_message,
                ai_response: ai_response || null,
                response_metadata: {
                    mcp_processed: false,
                    direct_n8n: true,
                    processing_time: processing_time || null,
                    kb_references: null
                },
                created_at: new Date().toISOString()
            };

            // Save to mock storage
            const histories = mockStorage.getHistories();
            histories.push(chatHistory);
            mockStorage.saveHistories(histories);

            // Update chat with new message
            chat.user_message = user_message;
            chat.ai_response = ai_response;
            chat.response_metadata.processing_time = processing_time;
            chat.updated_at = new Date().toISOString();
            mockStorage.saveChats(chats);

            return res.status(201).json({
                success: true,
                message: 'Group chat history saved successfully',
                data: {
                    history_id: historyId,
                    chat_id: chat_id,
                    chat_type: 'group',
                    user_message: user_message,
                    ai_response: ai_response,
                    processing_time: processing_time,
                    created_at: chatHistory.created_at
                }
            });

        } catch (error) {
            console.error('Create group chat history error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #12: Get group chat history
    async getGroupChatHistory(req, res) {
        try {
            const { chat_id } = req.params;
            const user_id = req.user?.user_id;

            if (!chat_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: chat_id or user_id'
                });
            }

            // Validate chat exists
            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id && c.chat_type === 'group');
            
            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Group chat not found'
                });
            }

            // Check if user has access to this chat
            if (chat.user_id !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this chat'
                });
            }

            // Get chat history
            const histories = mockStorage.getHistories();
            const chatHistories = histories.filter(h => h.chat_id === chat_id);

            return res.status(200).json({
                success: true,
                data: {
                    chat_id: chat_id,
                    chat_type: 'group',
                    total_history_entries: chatHistories.length,
                    history: chatHistories.map(entry => ({
                        history_id: entry.history_id,
                        user_message: entry.user_message,
                        ai_response: entry.ai_response,
                        response_metadata: entry.response_metadata,
                        created_at: entry.created_at
                    })),
                    chat_summary: {
                        first_message: chatHistories.length > 0 ? chatHistories[0].created_at : null,
                        last_message: chatHistories.length > 0 ? chatHistories[chatHistories.length - 1].created_at : null,
                        total_messages: chatHistories.length,
                        average_processing_time: chatHistories.length > 0 ? 
                            chatHistories.reduce((sum, entry) => sum + (entry.response_metadata.processing_time || 0), 0) / chatHistories.length : 0
                    }
                }
            });

        } catch (error) {
            console.error('Get group chat history error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #37: Save project chat history
    async createProjectChatHistory(req, res) {
        try {
            const { chat_id, user_message, ai_response, processing_time, kb_references } = req.body;
            const user_id = req.user?.user_id;

            if (!chat_id || !user_message || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: chat_id, user_message, or user_id'
                });
            }

            // Validate chat exists
            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id && c.chat_type === 'project');
            
            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Project chat not found'
                });
            }

            // Check if user has access to this chat
            if (chat.user_id !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this chat'
                });
            }

            // Generate unique history ID
            const historyId = this.systemIdGenerator.generateHistoryId(chat_id, this.systemIdGenerator.getInitials(req.user?.full_name || 'XX'));
            
            // Create chat history record
            const chatHistory = {
                history_id: historyId,
                chat_id: chat_id,
                chat_type: 'project',
                group_id: chat.group_id,
                project_id: chat.project_id,
                user_id: user_id,
                user_message: user_message,
                ai_response: ai_response || null,
                response_metadata: {
                    mcp_processed: chat.selected_kb_id ? true : false,
                    direct_n8n: !chat.selected_kb_id,
                    processing_time: processing_time || null,
                    kb_references: kb_references || null,
                    selected_kb_id: chat.selected_kb_id
                },
                created_at: new Date().toISOString()
            };

            // Save to mock storage
            const histories = mockStorage.getHistories();
            histories.push(chatHistory);
            mockStorage.saveHistories(histories);

            // Update chat with new message
            chat.user_message = user_message;
            chat.ai_response = ai_response;
            chat.response_metadata.processing_time = processing_time;
            chat.response_metadata.kb_references = kb_references;
            chat.updated_at = new Date().toISOString();
            mockStorage.saveChats(chats);

            return res.status(201).json({
                success: true,
                message: 'Project chat history saved successfully',
                data: {
                    history_id: historyId,
                    chat_id: chat_id,
                    chat_type: 'project',
                    project_id: chat.project_id,
                    user_message: user_message,
                    ai_response: ai_response,
                    processing_time: processing_time,
                    kb_references: kb_references,
                    selected_kb_id: chat.selected_kb_id,
                    created_at: chatHistory.created_at
                }
            });

        } catch (error) {
            console.error('Create project chat history error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #38: Get project chat history
    async getProjectChatHistory(req, res) {
        try {
            const { chat_id } = req.params;
            const user_id = req.user?.user_id;

            if (!chat_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: chat_id or user_id'
                });
            }

            // Validate chat exists
            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id && c.chat_type === 'project');
            
            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Project chat not found'
                });
            }

            // Check if user has access to this chat
            if (chat.user_id !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this chat'
                });
            }

            // Get chat history
            const histories = mockStorage.getHistories();
            const chatHistories = histories.filter(h => h.chat_id === chat_id);

            // Get knowledge base details if available
            let kbDetails = null;
            if (chat.selected_kb_id) {
                const kbs = mockStorage.getKnowledgeBases();
                const kb = kbs.find(k => k.kb_id === chat.selected_kb_id);
                if (kb) {
                    kbDetails = {
                        kb_id: kb.kb_id,
                        kb_name: kb.kb_name,
                        kb_description: kb.kb_description
                    };
                }
            }

            return res.status(200).json({
                success: true,
                data: {
                    chat_id: chat_id,
                    chat_type: 'project',
                    project_id: chat.project_id,
                    selected_kb: kbDetails,
                    total_history_entries: chatHistories.length,
                    history: chatHistories.map(entry => ({
                        history_id: entry.history_id,
                        user_message: entry.user_message,
                        ai_response: entry.ai_response,
                        response_metadata: entry.response_metadata,
                        created_at: entry.created_at
                    })),
                    chat_summary: {
                        first_message: chatHistories.length > 0 ? chatHistories[0].created_at : null,
                        last_message: chatHistories.length > 0 ? chatHistories[chatHistories.length - 1].created_at : null,
                        total_messages: chatHistories.length,
                        mcp_enhanced_messages: chatHistories.filter(entry => entry.response_metadata.mcp_processed).length,
                        direct_messages: chatHistories.filter(entry => !entry.response_metadata.mcp_processed).length,
                        average_processing_time: chatHistories.length > 0 ? 
                            chatHistories.reduce((sum, entry) => sum + (entry.response_metadata.processing_time || 0), 0) / chatHistories.length : 0
                    }
                }
            });

        } catch (error) {
            console.error('Get project chat history error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // Get all history for a project (helper method)
    async getProjectHistory(project_id) {
        try {
            const histories = mockStorage.getHistories();
            return histories.filter(h => h.project_id === project_id);
        } catch (error) {
            console.error('Get project history error:', error);
            return [];
        }
    }

    // Get all history for a group (helper method)
    async getGroupHistory(group_id) {
        try {
            const histories = mockStorage.getHistories();
            return histories.filter(h => h.group_id === group_id);
        } catch (error) {
            console.error('Get group history error:', error);
            return [];
        }
    }

    // Clean up old history entries (helper method)
    async cleanupOldHistory(daysToKeep = 30) {
        try {
            const histories = mockStorage.getHistories();
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

            const recentHistories = histories.filter(h => {
                const historyDate = new Date(h.created_at);
                return historyDate > cutoffDate;
            });

            if (recentHistories.length !== histories.length) {
                mockStorage.saveHistories(recentHistories);
                console.log(`Cleaned up ${histories.length - recentHistories.length} old history entries`);
            }
        } catch (error) {
            console.error('Cleanup old history error:', error);
        }
    }
}

module.exports = new HistoryController();
