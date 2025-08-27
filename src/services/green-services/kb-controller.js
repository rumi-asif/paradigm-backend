const { SystemIdGenerator } = require('../../utils/uuid-generator');
const mockStorage = require('../../database/mock-storage');

class KBController {
    constructor() {
        this.systemIdGenerator = new SystemIdGenerator();
    }

    // API #16: Upload knowledge base file
    async uploadKnowledgeBase(req, res) {
        try {
            const { project_id, kb_name, kb_description, file_type } = req.body;
            const user_id = req.user?.user_id;

            if (!project_id || !kb_name || !kb_description || !file_type || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: project_id, kb_name, kb_description, file_type, or user_id'
                });
            }

            // Validate project exists
            const projects = mockStorage.getProjects();
            const project = projects.find(p => p.project_id === project_id);
            
            if (!project) {
                return res.status(404).json({
                    success: false,
                    error: 'Project not found'
                });
            }

            // Check if user has access to this project
            if (project.created_by !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this project'
                });
            }

            // Generate unique KB ID
            const kbId = this.systemIdGenerator.generateKBId(project_id, this.systemIdGenerator.getInitials(req.user?.full_name || 'XX'));
            
            // Create knowledge base
            const knowledgeBase = {
                kb_id: kbId,
                kb_name: kb_name,
                kb_description: kb_description,
                project_id: project_id,
                group_id: project.group_id,
                created_by: user_id,
                file_type: file_type,
                upload_status: 'uploading', // Will be updated to 'ready' after MCP processing
                mcp_processed: false,
                additive_sequence: 1,
                created_at: new Date().toISOString()
            };

            // Save to mock storage
            const kbs = mockStorage.getKnowledgeBases();
            kbs.push(knowledgeBase);
            mockStorage.saveKnowledgeBases(kbs);

            // Update project knowledge bases array
            project.knowledge_bases.push(kbId);
            mockStorage.saveProjects(projects);

            return res.status(201).json({
                success: true,
                message: 'Knowledge base uploaded successfully',
                data: {
                    kb_id: kbId,
                    kb_name: kb_name,
                    kb_description: kb_description,
                    project_id: project_id,
                    file_type: file_type,
                    upload_status: 'uploading',
                    created_at: knowledgeBase.created_at
                }
            });

        } catch (error) {
            console.error('Upload knowledge base error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #17: Check if KWB is ready
    async checkKBStatus(req, res) {
        try {
            const { kb_id } = req.params;
            const user_id = req.user?.user_id;

            if (!kb_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: kb_id or user_id'
                });
            }

            // Get knowledge base
            const kbs = mockStorage.getKnowledgeBases();
            const kb = kbs.find(k => k.kb_id === kb_id);

            if (!kb) {
                return res.status(404).json({
                    success: false,
                    error: 'Knowledge base not found'
                });
            }

            // Check if user has access to this KB
            const projects = mockStorage.getProjects();
            const project = projects.find(p => p.project_id === kb.project_id);
            
            if (!project || (project.created_by !== user_id && !req.user?.assigned_groups?.includes(project.group_id))) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this knowledge base'
                });
            }

            return res.status(200).json({
                success: true,
                data: {
                    kb_id: kb.kb_id,
                    kb_name: kb.kb_name,
                    kb_description: kb.kb_description,
                    project_id: kb.project_id,
                    file_type: kb.file_type,
                    upload_status: kb.upload_status,
                    mcp_processed: kb.mcp_processed,
                    additive_sequence: kb.additive_sequence,
                    created_at: kb.created_at,
                    status_details: {
                        is_ready: kb.upload_status === 'ready',
                        is_processing: kb.upload_status === 'processing',
                        is_uploading: kb.upload_status === 'uploading',
                        mcp_ready: kb.mcp_processed,
                        can_be_used: kb.upload_status === 'ready' && kb.mcp_processed
                    }
                }
            });

        } catch (error) {
            console.error('Check KB status error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #18: List all KWB files in project
    async listKnowledgeBases(req, res) {
        try {
            const { project_id } = req.params;
            const user_id = req.user?.user_id;

            if (!project_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: project_id or user_id'
                });
            }

            // Validate project exists
            const projects = mockStorage.getProjects();
            const project = projects.find(p => p.project_id === project_id);
            
            if (!project) {
                return res.status(404).json({
                    success: false,
                    error: 'Project not found'
                });
            }

            // Check if user has access to this project
            if (project.created_by !== user_id && !req.user?.assigned_groups?.includes(project.group_id)) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this project'
                });
            }

            // Get all knowledge bases for this project
            const kbs = mockStorage.getKnowledgeBases();
            const projectKBs = kbs.filter(kb => kb.project_id === project_id);

            return res.status(200).json({
                success: true,
                data: {
                    project_id: project_id,
                    project_name: project.project_name,
                    total_knowledge_bases: projectKBs.length,
                    knowledge_bases: projectKBs.map(kb => ({
                        kb_id: kb.kb_id,
                        kb_name: kb.kb_name,
                        kb_description: kb.kb_description,
                        file_type: kb.file_type,
                        upload_status: kb.upload_status,
                        mcp_processed: kb.mcp_processed,
                        additive_sequence: kb.additive_sequence,
                        created_by: kb.created_by,
                        created_at: kb.created_at,
                        status_summary: {
                            is_ready: kb.upload_status === 'ready',
                            is_processing: kb.upload_status === 'processing',
                            is_uploading: kb.upload_status === 'uploading',
                            mcp_ready: kb.mcp_processed,
                            can_be_used: kb.upload_status === 'ready' && kb.mcp_processed
                        }
                    })),
                    statistics: {
                        ready_count: projectKBs.filter(kb => kb.upload_status === 'ready').length,
                        processing_count: projectKBs.filter(kb => kb.upload_status === 'processing').length,
                        uploading_count: projectKBs.filter(kb => kb.upload_status === 'uploading').length,
                        mcp_processed_count: projectKBs.filter(kb => kb.mcp_processed).length,
                        usable_count: projectKBs.filter(kb => kb.upload_status === 'ready' && kb.mcp_processed).length
                    }
                }
            });

        } catch (error) {
            console.error('List knowledge bases error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // Update KB status (for MCP processing)
    async updateKBStatus(kb_id, status, mcp_processed = false) {
        try {
            const kbs = mockStorage.getKnowledgeBases();
            const kb = kbs.find(k => k.kb_id === kb_id);
            
            if (kb) {
                kb.upload_status = status;
                kb.mcp_processed = mcp_processed;
                kb.updated_at = new Date().toISOString();
                mockStorage.saveKnowledgeBases(kbs);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Update KB status error:', error);
            return false;
        }
    }
}

module.exports = new KBController();
