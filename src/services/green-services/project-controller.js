const { SystemIdGenerator } = require('../../utils/uuid-generator');
const mockStorage = require('../../database/mock-storage');

class ProjectController {
    constructor() {
        this.systemIdGenerator = new SystemIdGenerator();
    }

    // API #13: Create new project
    async createProject(req, res) {
        try {
            const { project_name, project_description, group_id } = req.body;
            const user_id = req.user?.user_id;

            if (!project_name || !project_description || !group_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: project_name, project_description, group_id, or user_id'
                });
            }

            // Generate unique project ID
            const projectId = this.systemIdGenerator.generateProjectIdFromGroupId(group_id, this.systemIdGenerator.getInitials(req.user?.full_name || 'XX'));
            
            // Create project
            const project = {
                project_id: projectId,
                project_name: project_name,
                project_description: project_description,
                group_id: group_id,
                created_by: user_id,
                knowledge_bases: [],
                chat_count: 0,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            // Save to mock storage
            const projects = mockStorage.getProjects();
            projects.push(project);
            mockStorage.saveProjects(projects);

            return res.status(201).json({
                success: true,
                message: 'Project created successfully',
                data: {
                    project_id: projectId,
                    project_name: project_name,
                    project_description: project_description,
                    group_id: group_id,
                    created_by: user_id,
                    created_at: project.created_at
                }
            });

        } catch (error) {
            console.error('Create project error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #14: List all projects
    async listProjects(req, res) {
        try {
            const { group_id } = req.params;
            const user_id = req.user?.user_id;

            if (!group_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: group_id or user_id'
                });
            }

            // Get all projects for this group
            const projects = mockStorage.getProjects();
            const groupProjects = projects.filter(p => p.group_id === group_id);

            // Get knowledge bases for each project
            const kbs = mockStorage.getKnowledgeBases();
            const projectsWithKB = groupProjects.map(project => {
                const projectKBs = kbs.filter(kb => kb.project_id === project.project_id);
                return {
                    ...project,
                    knowledge_base_count: projectKBs.length,
                    knowledge_bases: projectKBs.map(kb => ({
                        kb_id: kb.kb_id,
                        kb_name: kb.kb_name,
                        upload_status: kb.upload_status
                    }))
                };
            });

            return res.status(200).json({
                success: true,
                data: {
                    group_id: group_id,
                    total_projects: projectsWithKB.length,
                    projects: projectsWithKB.map(project => ({
                        project_id: project.project_id,
                        project_name: project.project_name,
                        project_description: project.project_description,
                        created_by: project.created_by,
                        knowledge_base_count: project.knowledge_base_count,
                        chat_count: project.chat_count,
                        created_at: project.created_at,
                        updated_at: project.updated_at
                    }))
                }
            });

        } catch (error) {
            console.error('List projects error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #15: Get project details
    async getProjectDetails(req, res) {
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

            // Get knowledge bases for this project
            const kbs = mockStorage.getKnowledgeBases();
            const projectKBs = kbs.filter(kb => kb.project_id === project_id);

            // Get chats for this project
            const chats = mockStorage.getChats();
            const projectChats = chats.filter(c => c.project_id === project_id);

            // Get instructions for this project
            const instructions = mockStorage.getInstructions();
            const projectInstructions = instructions.filter(i => i.project_id === project_id);

            return res.status(200).json({
                success: true,
                data: {
                    project: {
                        project_id: project.project_id,
                        project_name: project.project_name,
                        project_description: project.project_description,
                        group_id: project.group_id,
                        created_by: project.created_by,
                        created_at: project.created_at,
                        updated_at: project.updated_at
                    },
                    knowledge_bases: projectKBs.map(kb => ({
                        kb_id: kb.kb_id,
                        kb_name: kb.kb_name,
                        kb_description: kb.kb_description,
                        file_type: kb.file_type,
                        upload_status: kb.upload_status,
                        mcp_processed: kb.mcp_processed,
                        created_at: kb.created_at
                    })),
                    chats: projectChats.map(chat => ({
                        chat_id: chat.chat_id,
                        user_id: chat.user_id,
                        selected_kb_id: chat.selected_kb_id,
                        user_message: chat.user_message,
                        ai_response: chat.ai_response,
                        created_at: chat.created_at
                    })),
                    instructions: projectInstructions.map(instruction => ({
                        instruction_id: instruction.instruction_id,
                        instruction_name: instruction.instruction_name,
                        instruction_content: instruction.instruction_content,
                        created_by: instruction.created_by,
                        created_at: instruction.created_at,
                        updated_at: instruction.updated_at
                    })),
                    statistics: {
                        total_knowledge_bases: projectKBs.length,
                        total_chats: projectChats.length,
                        total_instructions: projectInstructions.length,
                        ready_kbs: projectKBs.filter(kb => kb.upload_status === 'ready').length,
                        processing_kbs: projectKBs.filter(kb => kb.upload_status === 'processing').length
                    }
                }
            });

        } catch (error) {
            console.error('Get project details error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
}

module.exports = new ProjectController();
