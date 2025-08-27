const { SystemIdGenerator } = require('../../utils/uuid-generator');
const mockStorage = require('../../database/mock-storage');

class InstructionController {
    constructor() {
        this.systemIdGenerator = new SystemIdGenerator();
    }

    // API #19: Create instruction for KWB
    async createInstruction(req, res) {
        try {
            const { kb_id, instruction_name, instruction_content } = req.body;
            const user_id = req.user?.user_id;

            if (!kb_id || !instruction_name || !instruction_content || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: kb_id, instruction_name, instruction_content, or user_id'
                });
            }

            // Validate knowledge base exists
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

            // Check if KB already has an instruction (Critical Rule: Only ONE instruction per KB)
            const instructions = mockStorage.getInstructions();
            const existingInstruction = instructions.find(i => i.kb_id === kb_id);
            
            if (existingInstruction) {
                return res.status(400).json({
                    success: false,
                    error: 'Knowledge base already has an instruction. Update existing one instead.',
                    error_code: 'INSTRUCTION_ALREADY_EXISTS',
                    existing_instruction_id: existingInstruction.instruction_id
                });
            }

            // Generate unique instruction ID
            const instructionId = this.systemIdGenerator.generateInstructionId(kb_id, project.project_id, this.systemIdGenerator.getInitials(req.user?.full_name || 'XX'));
            
            // Create instruction
            const instruction = {
                instruction_id: instructionId,
                kb_id: kb_id,
                project_id: kb.project_id,
                group_id: kb.group_id,
                created_by: user_id,
                instruction_name: instruction_name,
                instruction_content: instruction_content,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            // Save to mock storage
            instructions.push(instruction);
            mockStorage.saveInstructions(instructions);

            return res.status(201).json({
                success: true,
                message: 'Instruction created successfully',
                data: {
                    instruction_id: instructionId,
                    kb_id: kb_id,
                    project_id: kb.project_id,
                    instruction_name: instruction_name,
                    instruction_content: instruction_content,
                    created_by: user_id,
                    created_at: instruction.created_at
                }
            });

        } catch (error) {
            console.error('Create instruction error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #20: Update instruction
    async updateInstruction(req, res) {
        try {
            const { instruction_id } = req.params;
            const { instruction_name, instruction_content } = req.body;
            const user_id = req.user?.user_id;

            if (!instruction_id || (!instruction_name && !instruction_content) || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: instruction_id, instruction_name or instruction_content, and user_id'
                });
            }

            // Get existing instruction
            const instructions = mockStorage.getInstructions();
            const instruction = instructions.find(i => i.instruction_id === instruction_id);

            if (!instruction) {
                return res.status(404).json({
                    success: false,
                    error: 'Instruction not found'
                });
            }

            // Check if user has access to this instruction
            const projects = mockStorage.getProjects();
            const project = projects.find(p => p.project_id === instruction.project_id);
            
            if (!project || (project.created_by !== user_id && !req.user?.assigned_groups?.includes(project.group_id))) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this instruction'
                });
            }

            // Update instruction fields
            if (instruction_name) {
                instruction.instruction_name = instruction_name;
            }
            if (instruction_content) {
                instruction.instruction_content = instruction_content;
            }
            
            instruction.updated_at = new Date().toISOString();

            // Save updated instruction
            mockStorage.saveInstructions(instructions);

            return res.status(200).json({
                success: true,
                message: 'Instruction updated successfully',
                data: {
                    instruction_id: instruction_id,
                    kb_id: instruction.kb_id,
                    project_id: instruction.project_id,
                    instruction_name: instruction.instruction_name,
                    instruction_content: instruction.instruction_content,
                    updated_by: user_id,
                    updated_at: instruction.updated_at
                }
            });

        } catch (error) {
            console.error('Update instruction error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #21: Get instruction for KWB
    async getInstruction(req, res) {
        try {
            const { kb_id } = req.params;
            const user_id = req.user?.user_id;

            if (!kb_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: kb_id or user_id'
                });
            }

            // Validate knowledge base exists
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

            // Get instruction for this KB
            const instructions = mockStorage.getInstructions();
            const instruction = instructions.find(i => i.kb_id === kb_id);

            if (!instruction) {
                return res.status(404).json({
                    success: false,
                    error: 'No instruction found for this knowledge base',
                    data: {
                        kb_id: kb_id,
                        has_instruction: false
                    }
                });
            }

            return res.status(200).json({
                success: true,
                data: {
                    instruction_id: instruction.instruction_id,
                    kb_id: instruction.kb_id,
                    project_id: instruction.project_id,
                    instruction_name: instruction.instruction_name,
                    instruction_content: instruction.instruction_content,
                    created_by: instruction.created_by,
                    created_at: instruction.created_at,
                    updated_at: instruction.updated_at,
                    metadata: {
                        has_instruction: true,
                        instruction_age: this.calculateAge(instruction.created_at),
                        last_updated: this.calculateAge(instruction.updated_at)
                    }
                }
            });

        } catch (error) {
            console.error('Get instruction error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // Helper method to calculate age
    calculateAge(timestamp) {
        const now = new Date();
        const created = new Date(timestamp);
        const diffMs = now - created;
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMinutes = Math.floor(diffMs / (1000 * 60));

        if (diffDays > 0) {
            return `${diffDays} day(s) ago`;
        } else if (diffHours > 0) {
            return `${diffHours} hour(s) ago`;
        } else if (diffMinutes > 0) {
            return `${diffMinutes} minute(s) ago`;
        } else {
            return 'Just now';
        }
    }

    // Get all instructions for a project (helper method)
    async getProjectInstructions(project_id) {
        try {
            const instructions = mockStorage.getInstructions();
            return instructions.filter(i => i.project_id === project_id);
        } catch (error) {
            console.error('Get project instructions error:', error);
            return [];
        }
    }
}

module.exports = new InstructionController();
