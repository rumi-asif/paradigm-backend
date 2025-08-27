const chatController = require('../../../src/services/green-services/chat-controller');
const projectController = require('../../../src/services/green-services/project-controller');
const kbController = require('../../../src/services/green-services/kb-controller');
const instructionController = require('../../../src/services/green-services/instruction-controller');
const fileController = require('../../../src/services/green-services/file-controller');
const sessionController = require('../../../src/services/green-services/session-controller');
const validationController = require('../../../src/services/green-services/validation-controller');
const historyController = require('../../../src/services/green-services/history-controller');
const corsHandler = require('../../../src/middleware/cors-handler');

export default async function handler(req, res) {
    if (corsHandler(req, res)) return;

    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }

    try {
        const { action, payload } = req.body || {};

        if (!action) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing action parameter' 
            });
        }

        // Group Chat Operations (12 APIs)
        switch (action) {
            // API #1: Create group chat
            case 'create_group_chat':
                req.body = payload;
                return await chatController.createGroupChat(req, res);

            // API #2: Send message to group chat
            case 'send_group_chat_message':
                req.body = payload;
                return await chatController.sendGroupChatMessage(req, res);

            // API #3: Get group chat history
            case 'get_group_chat_history':
                req.params = { chat_id: payload.chat_id };
                return await chatController.getGroupChatHistory(req, res);

            // API #4: List all group chats
            case 'list_group_chats':
                req.params = { group_id: payload.group_id };
                return await chatController.listGroupChats(req, res);

            // API #5: Upload files to group chat
            case 'upload_group_chat_file':
                req.body = payload;
                return await fileController.uploadFile(req, res);

            // API #6: List files in group chat
            case 'list_group_chat_files':
                req.params = { chat_id: payload.chat_id };
                return await fileController.listFiles(req, res);

            // API #7: Lock chat for 2 minutes
            case 'lock_group_chat':
                req.params = { chat_id: payload.chat_id };
                return await sessionController.lockChat(req, res);

            // API #8: Unlock chat
            case 'unlock_group_chat':
                req.params = { chat_id: payload.chat_id };
                return await sessionController.unlockChat(req, res);

            // API #9: Check if chat is locked
            case 'check_group_chat_lock_status':
                req.params = { resource_id: payload.chat_id };
                return await sessionController.checkLockStatus(req, res);

            // API #10: Check user can access chat
            case 'check_group_chat_permissions':
                req.params = { chat_id: payload.chat_id };
                return await validationController.checkChatPermissions(req, res);

            // API #11: Save chat history
            case 'create_group_chat_history':
                req.body = payload;
                return await historyController.createGroupChatHistory(req, res);

            // API #12: Get chat history
            case 'get_group_chat_history_list':
                req.params = { chat_id: payload.chat_id };
                return await historyController.getGroupChatHistory(req, res);

            // Project Management (3 APIs)
            // API #13: Create new project
            case 'create_project':
                req.body = payload;
                return await projectController.createProject(req, res);

            // API #14: List all projects
            case 'list_projects':
                req.params = { group_id: payload.group_id };
                return await projectController.listProjects(req, res);

            // API #15: Get project details
            case 'get_project_details':
                req.params = { project_id: payload.project_id };
                return await projectController.getProjectDetails(req, res);

            // Knowledge Base Management (3 APIs)
            // API #16: Upload knowledge base file
            case 'upload_knowledge_base':
                req.body = payload;
                return await kbController.uploadKnowledgeBase(req, res);

            // API #17: Check if KWB is ready
            case 'check_kb_status':
                req.params = { kb_id: payload.kb_id };
                return await kbController.checkKBStatus(req, res);

            // API #18: List all KWB files in project
            case 'list_knowledge_bases':
                req.params = { project_id: payload.project_id };
                return await kbController.listKnowledgeBases(req, res);

            // Instructions Management (3 APIs)
            // API #19: Create instruction for KWB
            case 'create_instruction':
                req.body = payload;
                return await instructionController.createInstruction(req, res);

            // API #20: Update instruction
            case 'update_instruction':
                req.params = { instruction_id: payload.instruction_id };
                req.body = payload;
                return await instructionController.updateInstruction(req, res);

            // API #21: Get instruction for KWB
            case 'get_instruction':
                req.params = { kb_id: payload.kb_id };
                return await instructionController.getInstruction(req, res);

            // Project Chat Operations (5 APIs)
            // API #22: Create project chat
            case 'create_project_chat':
                req.body = payload;
                return await chatController.createProjectChat(req, res);

            // API #23: Send message to project chat
            case 'send_project_chat_message':
                req.body = payload;
                return await chatController.sendProjectChatMessage(req, res);

            // API #24: Get project chat history
            case 'get_project_chat_history':
                req.params = { chat_id: payload.chat_id };
                return await chatController.getProjectChatHistory(req, res);

            // API #25: List all chats in project
            case 'list_project_chats':
                req.params = { project_id: payload.project_id };
                return await chatController.listProjectChats(req, res);

            // API #26: Select KWB for chat
            case 'select_kb_for_chat':
                req.body = payload;
                return await chatController.selectKBForChat(req, res);

            // File Operations (2 APIs)
            // API #27: Upload files to project chat
            case 'upload_project_chat_file':
                req.body = payload;
                return await fileController.uploadFile(req, res);

            // API #28: List files in project chat
            case 'list_project_chat_files':
                req.params = { chat_id: payload.chat_id };
                return await fileController.listFiles(req, res);

            // Session Management (5 APIs)
            // API #29: Lock project chat for 2 minutes
            case 'lock_project_chat':
                req.params = { chat_id: payload.chat_id };
                return await sessionController.lockChat(req, res);

            // API #30: Unlock project chat
            case 'unlock_project_chat':
                req.params = { chat_id: payload.chat_id };
                return await sessionController.unlockChat(req, res);

            // API #31: Lock entire project
            case 'lock_project':
                req.params = { project_id: payload.project_id };
                return await sessionController.lockProject(req, res);

            // API #32: Unlock project
            case 'unlock_project':
                req.params = { project_id: payload.project_id };
                return await sessionController.unlockProject(req, res);

            // API #33: Check lock status
            case 'check_project_lock_status':
                req.params = { resource_id: payload.resource_id };
                return await sessionController.checkLockStatus(req, res);

            // Validation (3 APIs)
            // API #34: Check KWB selection rules
            case 'check_kb_selection_rules':
                req.params = { chat_id: payload.chat_id };
                return await validationController.checkKBSelectionRules(req, res);

            // API #35: Check user can access project chat
            case 'check_project_chat_permissions':
                req.params = { chat_id: payload.chat_id };
                return await validationController.checkChatPermissions(req, res);

            // API #36: Check user can access project
            case 'check_project_access':
                req.params = { project_id: payload.project_id };
                return await validationController.checkProjectAccess(req, res);

            // History Management (2 APIs)
            // API #37: Save project chat history
            case 'create_project_chat_history':
                req.body = payload;
                return await historyController.createProjectChatHistory(req, res);

            // API #38: Get project chat history
            case 'get_project_chat_history_list':
                req.params = { chat_id: payload.chat_id };
                return await historyController.getProjectChatHistory(req, res);

            // Utility actions
            case 'get_green_services_status':
                return res.status(200).json({
                    success: true,
                    message: 'Green Services webhook is operational',
                    data: {
                        total_apis: 38,
                        group_chat_apis: 12,
                        project_chat_apis: 26,
                        available_actions: [
                            'create_group_chat', 'send_group_chat_message', 'get_group_chat_history',
                            'list_group_chats', 'upload_group_chat_file', 'list_group_chat_files',
                            'lock_group_chat', 'unlock_group_chat', 'check_group_chat_lock_status',
                            'check_group_chat_permissions', 'create_group_chat_history', 'get_group_chat_history_list',
                            'create_project', 'list_projects', 'get_project_details',
                            'upload_knowledge_base', 'check_kb_status', 'list_knowledge_bases',
                            'create_instruction', 'update_instruction', 'get_instruction',
                            'create_project_chat', 'send_project_chat_message', 'get_project_chat_history',
                            'list_project_chats', 'select_kb_for_chat', 'upload_project_chat_file',
                            'list_project_chat_files', 'lock_project_chat', 'unlock_project_chat',
                            'lock_project', 'unlock_project', 'check_project_lock_status',
                            'check_kb_selection_rules', 'check_project_chat_permissions', 'check_project_access',
                            'create_project_chat_history', 'get_project_chat_history_list'
                        ]
                    }
                });

            default:
                return res.status(400).json({ 
                    success: false, 
                    error: 'Unknown action',
                    available_actions: [
                        'create_group_chat', 'send_group_chat_message', 'get_group_chat_history',
                        'list_group_chats', 'upload_group_chat_file', 'list_group_chat_files',
                        'lock_group_chat', 'unlock_group_chat', 'check_group_chat_lock_status',
                        'check_group_chat_permissions', 'create_group_chat_history', 'get_group_chat_history_list',
                        'create_project', 'list_projects', 'get_project_details',
                        'upload_knowledge_base', 'check_kb_status', 'list_knowledge_bases',
                        'create_instruction', 'update_instruction', 'get_instruction',
                        'create_project_chat', 'send_project_chat_message', 'get_project_chat_history',
                        'list_project_chats', 'select_kb_for_chat', 'upload_project_chat_file',
                        'list_project_chat_files', 'lock_project_chat', 'unlock_project_chat',
                        'lock_project', 'unlock_project', 'check_project_lock_status',
                        'check_kb_selection_rules', 'check_project_chat_permissions', 'check_project_access',
                        'create_project_chat_history', 'get_project_chat_history_list'
                    ]
                });
        }
    } catch (error) {
        console.error('Green Services webhook error:', error);
        return res.status(500).json({ 
            success: false, 
            error: 'Internal server error',
            details: error.message
        });
    }
}
