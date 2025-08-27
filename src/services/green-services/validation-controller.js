const mockStorage = require('../../database/mock-storage');

class ValidationController {
    constructor() {
        // Initialize validation rules
        this.validationRules = {
            kb_selection: {
                max_per_chat: 1,
                lock_after_first_message: true
            },
            chat_permissions: {
                require_ownership: true,
                allow_group_access: true
            },
            project_access: {
                require_membership: true,
                allow_creator_access: true
            }
        };
    }

    // API #10 & #35: Check user can access chat
    async checkChatPermissions(req, res) {
        try {
            const { chat_id } = req.params;
            const user_id = req.user?.user_id;

            if (!chat_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: chat_id or user_id'
                });
            }

            // Get chat details
            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id);
            
            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Chat not found'
                });
            }

            // Check if user is the chat owner
            const isOwner = chat.user_id === user_id;
            
            // Check if user has group access
            const hasGroupAccess = req.user?.assigned_groups?.includes(chat.group_id);

            // Determine access level
            let accessLevel = 'none';
            let canAccess = false;
            let permissions = [];

            if (isOwner) {
                accessLevel = 'owner';
                canAccess = true;
                permissions = ['read', 'write', 'delete', 'manage_files', 'lock_unlock'];
            } else if (hasGroupAccess) {
                accessLevel = 'group_member';
                canAccess = true;
                permissions = ['read', 'view_files'];
            }

            return res.status(200).json({
                success: true,
                data: {
                    chat_id: chat_id,
                    chat_type: chat.chat_type,
                    user_id: user_id,
                    access_granted: canAccess,
                    access_level: accessLevel,
                    permissions: permissions,
                    chat_details: {
                        owner: chat.user_id,
                        group_id: chat.group_id,
                        project_id: chat.project_id || null,
                        created_at: chat.created_at
                    },
                    user_context: {
                        is_owner: isOwner,
                        has_group_access: hasGroupAccess,
                        assigned_groups: req.user?.assigned_groups || []
                    }
                }
            });

        } catch (error) {
            console.error('Check chat permissions error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #34: Check KWB selection rules
    async checkKBSelectionRules(req, res) {
        try {
            const { chat_id } = req.params;
            const user_id = req.user?.user_id;

            if (!chat_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: chat_id or user_id'
                });
            }

            // Get chat details
            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id);
            
            if (!chat) {
                return res.status(404).json({
                    success: false,
                    error: 'Chat not found'
                });
            }

            // Check if user has access to this chat
            if (chat.user_id !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this chat'
                });
            }

            // Get project details if this is a project chat
            let project = null;
            let availableKBs = [];
            let currentKB = null;

            if (chat.chat_type === 'project' && chat.project_id) {
                const projects = mockStorage.getProjects();
                project = projects.find(p => p.project_id === chat.project_id);
                
                if (project) {
                    // Get available knowledge bases for this project
                    const kbs = mockStorage.getKnowledgeBases();
                    availableKBs = kbs.filter(kb => 
                        kb.project_id === chat.project_id && 
                        kb.upload_status === 'ready' && 
                        kb.mcp_processed
                    );
                }

                // Get current KB selection
                if (chat.selected_kb_id) {
                    const kbs = mockStorage.getKnowledgeBases();
                    currentKB = kbs.find(kb => kb.kb_id === chat.selected_kb_id);
                }
            }

            // Check KB selection rules
            const rules = this.validationRules.kb_selection;
            const hasMessages = chat.user_message && chat.user_message.trim() !== '';
            const canChangeKB = !hasMessages || !rules.lock_after_first_message;

            return res.status(200).json({
                success: true,
                data: {
                    chat_id: chat_id,
                    chat_type: chat.chat_type,
                    kb_selection_rules: {
                        max_per_chat: rules.max_per_chat,
                        lock_after_first_message: rules.lock_after_first_message,
                        can_change_kb: canChangeKB
                    },
                    current_status: {
                        has_messages: hasMessages,
                        current_kb: currentKB ? {
                            kb_id: currentKB.kb_id,
                            kb_name: currentKB.kb_name,
                            kb_description: currentKB.kb_description
                        } : null,
                        kb_locked: hasMessages && rules.lock_after_first_message
                    },
                    available_knowledge_bases: availableKBs.map(kb => ({
                        kb_id: kb.kb_id,
                        kb_name: kb.kb_name,
                        kb_description: kb.kb_description,
                        file_type: kb.file_type,
                        mcp_processed: kb.mcp_processed
                    })),
                    validation_result: {
                        can_select_kb: canChangeKB,
                        can_change_kb: canChangeKB,
                        max_kb_allowed: rules.max_per_chat,
                        reason: canChangeKB ? 'KB selection allowed' : 'KB selection locked after first message'
                    }
                }
            });

        } catch (error) {
            console.error('Check KB selection rules error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #36: Check user can access project
    async checkProjectAccess(req, res) {
        try {
            const { project_id } = req.params;
            const user_id = req.user?.user_id;

            if (!project_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: project_id or user_id'
                });
            }

            // Get project details
            const projects = mockStorage.getProjects();
            const project = projects.find(p => p.project_id === project_id);
            
            if (!project) {
                return res.status(404).json({
                    success: false,
                    error: 'Project not found'
                });
            }

            // Check if user is the project creator
            const isCreator = project.created_by === user_id;
            
            // Check if user has group access
            const hasGroupAccess = req.user?.assigned_groups?.includes(project.group_id);

            // Determine access level
            let accessLevel = 'none';
            let canAccess = false;
            let permissions = [];

            if (isCreator) {
                accessLevel = 'creator';
                canAccess = true;
                permissions = ['read', 'write', 'delete', 'manage_kb', 'manage_instructions', 'manage_chats', 'lock_unlock'];
            } else if (hasGroupAccess) {
                accessLevel = 'group_member';
                canAccess = true;
                permissions = ['read', 'create_chats', 'upload_files', 'view_kb', 'view_instructions'];
            }

            // Get project statistics
            const kbs = mockStorage.getKnowledgeBases();
            const projectKBs = kbs.filter(kb => kb.project_id === project_id);
            
            const chats = mockStorage.getChats();
            const projectChats = chats.filter(c => c.project_id === project_id);

            const instructions = mockStorage.getInstructions();
            const projectInstructions = instructions.filter(i => i.project_id === project_id);

            return res.status(200).json({
                success: true,
                data: {
                    project_id: project_id,
                    project_name: project.project_name,
                    user_id: user_id,
                    access_granted: canAccess,
                    access_level: accessLevel,
                    permissions: permissions,
                    project_details: {
                        creator: project.created_by,
                        group_id: project.group_id,
                        created_at: project.created_at,
                        updated_at: project.updated_at
                    },
                    user_context: {
                        is_creator: isCreator,
                        has_group_access: hasGroupAccess,
                        assigned_groups: req.user?.assigned_groups || []
                    },
                    project_statistics: {
                        knowledge_bases: projectKBs.length,
                        chats: projectChats.length,
                        instructions: projectInstructions.length,
                        ready_kbs: projectKBs.filter(kb => kb.upload_status === 'ready').length,
                        mcp_processed_kbs: projectKBs.filter(kb => kb.mcp_processed).length
                    }
                }
            });

        } catch (error) {
            console.error('Check project access error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // Validate KB selection for project chat (helper method)
    async validateKBSelection(chat_id, kb_id, user_id) {
        try {
            const chats = mockStorage.getChats();
            const chat = chats.find(c => c.chat_id === chat_id);
            
            if (!chat || chat.chat_type !== 'project') {
                return { valid: false, error: 'Invalid project chat' };
            }

            // Check if user owns the chat
            if (chat.user_id !== user_id) {
                return { valid: false, error: 'Access denied' };
            }

            // Check if chat already has messages (KB selection locked)
            if (chat.user_message && chat.user_message.trim() !== '') {
                return { valid: false, error: 'Cannot change KB selection after chat has begun' };
            }

            // Validate KB exists and belongs to project
            if (kb_id) {
                const kbs = mockStorage.getKnowledgeBases();
                const kb = kbs.find(k => k.kb_id === kb_id && k.project_id === chat.project_id);
                
                if (!kb) {
                    return { valid: false, error: 'Selected knowledge base not found or does not belong to this project' };
                }

                if (kb.upload_status !== 'ready' || !kb.mcp_processed) {
                    return { valid: false, error: 'Selected knowledge base is not ready for use' };
                }
            }

            return { valid: true };
        } catch (error) {
            console.error('Validate KB selection error:', error);
            return { valid: false, error: 'Validation error' };
        }
    }

    // Check if user can perform action on resource (helper method)
    async canPerformAction(user_id, resource_type, resource_id, action) {
        try {
            switch (resource_type) {
                case 'chat':
                    const chats = mockStorage.getChats();
                    const chat = chats.find(c => c.chat_id === resource_id);
                    if (!chat) return false;
                    return chat.user_id === user_id;

                case 'project':
                    const projects = mockStorage.getProjects();
                    const project = projects.find(p => p.project_id === resource_id);
                    if (!project) return false;
                    return project.created_by === user_id || req.user?.assigned_groups?.includes(project.group_id);

                case 'knowledge_base':
                    const kbs = mockStorage.getKnowledgeBases();
                    const kb = kbs.find(k => k.kb_id === resource_id);
                    if (!kb) return false;
                    const projectForKB = projects.find(p => p.project_id === kb.project_id);
                    return projectForKB?.created_by === user_id || req.user?.assigned_groups?.includes(projectForKB?.group_id);

                default:
                    return false;
            }
        } catch (error) {
            console.error('Can perform action error:', error);
            return false;
        }
    }
}

module.exports = new ValidationController();
