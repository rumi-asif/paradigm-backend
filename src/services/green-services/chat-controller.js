const { SystemIdGenerator } = require('../../utils/uuid-generator');
const mockStorage = require('../../database/mock-storage');

class ChatController {
    constructor() {
        this.systemIdGenerator = new SystemIdGenerator();
    }

    // Group Chat Operations
    async createGroupChat(req, res) {
        try {
            const { group_id, initial_message } = req.body;
            const user_id = req.user?.user_id;

            if (!group_id || !initial_message || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            const chatId = this.systemIdGenerator.generateChatId('group', group_id, this.systemIdGenerator.getInitials(req.user?.full_name || 'XX'));
            
            const groupChat = {
                chat_id: chatId,
                chat_type: 'group',
                group_id: group_id,
                user_id: user_id,
                user_message: initial_message,
                ai_response: null,
                response_metadata: {
                    mcp_processed: false,
                    direct_n8n: true,
                    processing_time: null
                },
                created_at: new Date().toISOString()
            };

            const chats = mockStorage.getChats();
            chats.push(groupChat);
            mockStorage.saveChats(chats);

            return res.status(201).json({
                success: true,
                message: 'Group chat created successfully',
                data: {
                    chat_id: chatId,
                    chat_type: 'group',
                    group_id: group_id,
                    user_id: user_id,
                    created_at: groupChat.created_at
                }
            });

        } catch (error) {
            console.error('Create group chat error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    async sendGroupChatMessage(req, res) {
        try {
            const { chat_id, message } = req.body;
            const user_id = req.user?.user_id;

            if (!chat_id || !message || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id && c.chat_type === 'group');

            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Group chat not found'
                });
            }

            if (chat.user_id !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied'
                });
            }

            chat.user_message = message;
            chat.updated_at = new Date().toISOString();
            mockStorage.saveChats(chats);

            return res.status(200).json({
                success: true,
                message: 'Message sent successfully',
                data: {
                    chat_id: chat_id,
                    message: message,
                    sent_at: chat.updated_at
                }
            });

        } catch (error) {
            console.error('Send group chat message error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    async getGroupChatHistory(req, res) {
        try {
            const { chat_id } = req.params;
            const user_id = req.user?.user_id;

            if (!chat_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id && c.chat_type === 'group');

            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Group chat not found'
                });
            }

            if (chat.user_id !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied'
                });
            }

            return res.status(200).json({
                success: true,
                data: {
                    chat_id: chat_id,
                    chat_type: 'group',
                    group_id: chat.group_id,
                    user_id: chat.user_id,
                    user_message: chat.user_message,
                    ai_response: chat.ai_response,
                    response_metadata: chat.response_metadata,
                    created_at: chat.created_at,
                    updated_at: chat.updated_at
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

    async listGroupChats(req, res) {
        try {
            const { group_id } = req.params;
            const user_id = req.user?.user_id;

            if (!group_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            const chats = mockStorage.getChats();
            const groupChats = chats.filter(c => 
                c.chat_type === 'group' && 
                c.group_id === group_id
            );

            return res.status(200).json({
                success: true,
                data: {
                    group_id: group_id,
                    total_chats: groupChats.length,
                    chats: groupChats.map(chat => ({
                        chat_id: chat.chat_id,
                        user_id: chat.user_id,
                        user_message: chat.user_message,
                        ai_response: chat.ai_response,
                        created_at: chat.created_at,
                        updated_at: chat.updated_at
                    }))
                }
            });

        } catch (error) {
            console.error('List group chats error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // Project Chat Operations
    async createProjectChat(req, res) {
        try {
            const { project_id, selected_kb_id, initial_message } = req.body;
            const user_id = req.user?.user_id;

            if (!project_id || !initial_message || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            if (selected_kb_id) {
                const kbs = mockStorage.getKnowledgeBases();
                const kb = kbs.find(k => k.kb_id === selected_kb_id && k.project_id === project_id);
                
                if (!kb) {
                    return res.status(400).json({
                        success: false,
                        error: 'Selected knowledge base not found or does not belong to this project'
                    });
                }
            }

            const chatId = this.systemIdGenerator.generateChatId('project', project_id, this.systemIdGenerator.getInitials(req.user?.full_name || 'XX'));
            
            const projectChat = {
                chat_id: chatId,
                chat_type: 'project',
                project_id: project_id,
                group_id: req.user?.assigned_groups?.[0],
                user_id: user_id,
                selected_kb_id: selected_kb_id || null,
                user_message: initial_message,
                ai_response: null,
                response_metadata: {
                    mcp_processed: selected_kb_id ? true : false,
                    kb_references: selected_kb_id ? [] : null,
                    processing_time: null
                },
                created_at: new Date().toISOString()
            };

            const chats = mockStorage.getChats();
            chats.push(projectChat);
            mockStorage.saveChats(chats);

            return res.status(201).json({
                success: true,
                message: 'Project chat created successfully',
                data: {
                    chat_id: chatId,
                    chat_type: 'project',
                    project_id: project_id,
                    selected_kb_id: selected_kb_id,
                    user_id: user_id,
                    created_at: projectChat.created_at
                }
            });

        } catch (error) {
            console.error('Create project chat error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    async sendProjectChatMessage(req, res) {
        try {
            const { chat_id, message } = req.body;
            const user_id = req.user?.user_id;

            if (!chat_id || !message || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id && c.chat_type === 'project');

            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Project chat not found'
                });
            }

            if (chat.user_id !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied'
                });
            }

            chat.user_message = message;
            chat.updated_at = new Date().toISOString();
            mockStorage.saveChats(chats);

            return res.status(200).json({
                success: true,
                message: 'Message sent successfully',
                data: {
                    chat_id: chat_id,
                    message: message,
                    sent_at: chat.updated_at
                }
            });

        } catch (error) {
            console.error('Send project chat message error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    async getProjectChatHistory(req, res) {
        try {
            const { chat_id } = req.params;
            const user_id = req.user?.user_id;

            if (!chat_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id && c.chat_type === 'project');

            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Project chat not found'
                });
            }

            if (chat.user_id !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied'
                });
            }

            return res.status(200).json({
                success: true,
                data: {
                    chat_id: chat_id,
                    chat_type: 'project',
                    project_id: chat.project_id,
                    group_id: chat.group_id,
                    user_id: chat.user_id,
                    selected_kb_id: chat.selected_kb_id,
                    user_message: chat.user_message,
                    ai_response: chat.ai_response,
                    response_metadata: chat.response_metadata,
                    created_at: chat.created_at,
                    updated_at: chat.updated_at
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

    async listProjectChats(req, res) {
        try {
            const { project_id } = req.params;
            const user_id = req.user?.user_id;

            if (!project_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            const chats = mockStorage.getChats();
            const projectChats = chats.filter(c => 
                c.chat_type === 'project' && 
                c.project_id === project_id
            );

            return res.status(200).json({
                success: true,
                data: {
                    project_id: project_id,
                    total_chats: projectChats.length,
                    chats: projectChats.map(chat => ({
                        chat_id: chat.chat_id,
                        user_id: chat.user_id,
                        selected_kb_id: chat.selected_kb_id,
                        user_message: chat.user_message,
                        ai_response: chat.ai_response,
                        created_at: chat.created_at,
                        updated_at: chat.updated_at
                    }))
                }
            });

        } catch (error) {
            console.error('List project chats error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    async selectKBForChat(req, res) {
        try {
            const { chat_id, kb_id } = req.body;
            const user_id = req.user?.user_id;

            if (!chat_id || !kb_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id && c.chat_type === 'project');

            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Project chat not found'
                });
            }

            if (chat.user_id !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied'
                });
            }

            if (chat.user_message && chat.user_message !== '') {
                return res.status(400).json({
                    success: false,
                    error: 'Cannot change KB selection after chat has begun',
                    error_code: 'KB_SELECTION_LOCKED'
                });
            }

            const kbs = mockStorage.getKnowledgeBases();
            const kb = kbs.find(k => k.kb_id === kb_id && k.project_id === chat.project_id);
            
            if (!kb) {
                return res.status(400).json({
                    success: false,
                    error: 'Selected knowledge base not found or does not belong to this project'
                });
            }

            chat.selected_kb_id = kb_id;
            chat.response_metadata.mcp_processed = true;
            chat.updated_at = new Date().toISOString();
            mockStorage.saveChats(chats);

            return res.status(200).json({
                success: true,
                message: 'Knowledge base selected for chat successfully',
                data: {
                    chat_id: chat_id,
                    selected_kb_id: kb_id,
                    kb_name: kb.kb_name,
                    updated_at: chat.updated_at
                }
            });

        } catch (error) {
            console.error('Select KB for chat error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
}

module.exports = new ChatController();
