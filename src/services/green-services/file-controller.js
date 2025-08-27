const { SystemIdGenerator } = require('../../utils/uuid-generator');
const mockStorage = require('../../database/mock-storage');

class FileController {
    constructor() {
        this.systemIdGenerator = new SystemIdGenerator();
    }

    // API #5 & #27: Upload files to chat (works for both group and project chats)
    async uploadFile(req, res) {
        try {
            const { chat_id, file_name, file_type, file_size } = req.body;
            const user_id = req.user?.user_id;

            if (!chat_id || !file_name || !file_type || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: chat_id, file_name, file_type, or user_id'
                });
            }

            // Validate chat exists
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

            // Generate unique file ID with chat serial inheritance
            const fileId = this.systemIdGenerator.generateFileId(chat_id, chat.chat_type, this.systemIdGenerator.getInitials(req.user?.full_name || 'XX'));
            
            // Create file record
            const file = {
                file_id: fileId,
                chat_id: chat_id,
                chat_type: chat.chat_type,
                group_id: chat.group_id,
                project_id: chat.project_id || null,
                user_id: user_id,
                file_name: file_name,
                file_type: file_type,
                file_size: file_size || 0,
                upload_status: 'ready',
                created_at: new Date().toISOString()
            };

            // Save to mock storage
            const files = mockStorage.getFiles();
            files.push(file);
            mockStorage.saveFiles(files);

            return res.status(201).json({
                success: true,
                message: 'File uploaded successfully',
                data: {
                    file_id: fileId,
                    chat_id: chat_id,
                    chat_type: chat.chat_type,
                    file_name: file_name,
                    file_type: file_type,
                    file_size: file_size,
                    upload_status: 'ready',
                    created_at: file.created_at
                }
            });

        } catch (error) {
            console.error('Upload file error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #6 & #28: List files in chat
    async listFiles(req, res) {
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

            // Get all files for this chat
            const files = mockStorage.getFiles();
            const chatFiles = files.filter(f => f.chat_id === chat_id);

            return res.status(200).json({
                success: true,
                data: {
                    chat_id: chat_id,
                    chat_type: chat.chat_type,
                    total_files: chatFiles.length,
                    files: chatFiles.map(file => ({
                        file_id: file.file_id,
                        file_name: file.file_name,
                        file_type: file.file_type,
                        file_size: file.file_size,
                        upload_status: file.upload_status,
                        created_at: file.created_at,
                        metadata: {
                            is_image: ['png', 'jpg', 'jpeg', 'gif', 'svg'].includes(file.file_type.toLowerCase()),
                            is_document: ['pdf', 'doc', 'docx', 'txt', 'md'].includes(file.file_type.toLowerCase()),
                            is_archive: ['zip', 'rar', '7z', 'tar', 'gz'].includes(file.file_type.toLowerCase())
                        }
                    })),
                    statistics: {
                        total_files: chatFiles.length,
                        image_files: chatFiles.filter(f => ['png', 'jpg', 'jpeg', 'gif', 'svg'].includes(f.file_type.toLowerCase())).length,
                        document_files: chatFiles.filter(f => ['pdf', 'doc', 'docx', 'txt', 'md'].includes(f.file_type.toLowerCase())).length,
                        archive_files: chatFiles.filter(f => ['zip', 'rar', '7z', 'tar', 'gz'].includes(f.file_type.toLowerCase())).length,
                        other_files: chatFiles.filter(f => !['png', 'jpg', 'jpeg', 'gif', 'svg', 'pdf', 'doc', 'docx', 'txt', 'md', 'zip', 'rar', '7z', 'tar', 'gz'].includes(f.file_type.toLowerCase())).length
                    }
                }
            });

        } catch (error) {
            console.error('List files error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // Get file by ID
    async getFileById(file_id) {
        try {
            const files = mockStorage.getFiles();
            return files.find(f => f.file_id === file_id);
        } catch (error) {
            console.error('Get file by ID error:', error);
            return null;
        }
    }

    // Get files by project (helper method)
    async getProjectFiles(project_id) {
        try {
            const files = mockStorage.getFiles();
            return files.filter(f => f.project_id === project_id);
        } catch (error) {
            console.error('Get project files error:', error);
            return [];
        }
    }

    // Get files by group (helper method)
    async getGroupFiles(group_id) {
        try {
            const files = mockStorage.getFiles();
            return files.filter(f => f.group_id === group_id);
        } catch (error) {
            console.error('Get group files error:', error);
            return [];
        }
    }

    // Update file status
    async updateFileStatus(file_id, status) {
        try {
            const files = mockStorage.getFiles();
            const file = files.find(f => f.file_id === file_id);
            
            if (file) {
                file.upload_status = status;
                file.updated_at = new Date().toISOString();
                mockStorage.saveFiles(files);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Update file status error:', error);
            return false;
        }
    }

    // Delete file
    async deleteFile(file_id, user_id) {
        try {
            const files = mockStorage.getFiles();
            const file = files.find(f => f.file_id === file_id);
            
            if (!file) {
                return { success: false, error: 'File not found' };
            }

            // Check if user has access to delete this file
            if (file.user_id !== user_id) {
                return { success: false, error: 'Access denied to delete this file' };
            }

            // Remove file from array
            const updatedFiles = files.filter(f => f.file_id !== file_id);
            mockStorage.saveFiles(updatedFiles);

            return { success: true, message: 'File deleted successfully' };
        } catch (error) {
            console.error('Delete file error:', error);
            return { success: false, error: 'Internal server error' };
        }
    }
}

module.exports = new FileController();
