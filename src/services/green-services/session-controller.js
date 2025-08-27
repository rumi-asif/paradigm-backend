const mockStorage = require('../../database/mock-storage');

class SessionController {
    constructor() {
        this.lockDuration = 2 * 60 * 1000; // 2 minutes in milliseconds
    }

    // API #7 & #29: Lock chat for 2 minutes
    async lockChat(req, res) {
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

            // Check if chat is already locked
            const sessions = mockStorage.getSessions();
            const existingLock = sessions.find(s => 
                s.resource_id === chat_id && 
                s.resource_type === 'chat' && 
                s.status === 'locked'
            );

            if (existingLock) {
                return res.status(400).json({
                    success: false,
                    error: 'Chat is already locked',
                    data: {
                        locked_by: existingLock.user_id,
                        locked_at: existingLock.locked_at,
                        expires_at: existingLock.expires_at
                    }
                });
            }

            // Create chat lock
            const lockExpiry = new Date(Date.now() + this.lockDuration);
            const chatLock = {
                session_id: `lock-${Date.now()}-${user_id}`,
                resource_id: chat_id,
                resource_type: 'chat',
                user_id: user_id,
                status: 'locked',
                locked_at: new Date().toISOString(),
                expires_at: lockExpiry.toISOString(),
                created_at: new Date().toISOString()
            };

            // Save lock to sessions
            sessions.push(chatLock);
            mockStorage.saveSessions(sessions);

            return res.status(200).json({
                success: true,
                message: 'Chat locked successfully',
                data: {
                    chat_id: chat_id,
                    locked_by: user_id,
                    locked_at: chatLock.locked_at,
                    expires_at: chatLock.expires_at,
                    duration_minutes: 2
                }
            });

        } catch (error) {
            console.error('Lock chat error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #8 & #30: Unlock chat
    async unlockChat(req, res) {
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

            // Find and remove chat lock
            const sessions = mockStorage.getSessions();
            const chatLock = sessions.find(s => 
                s.resource_id === chat_id && 
                s.resource_type === 'chat' && 
                s.status === 'locked'
            );

            if (!chatLock) {
                return res.status(400).json({
                    success: false,
                    error: 'Chat is not locked'
                });
            }

            // Remove the lock
            const updatedSessions = sessions.filter(s => s.session_id !== chatLock.session_id);
            mockStorage.saveSessions(updatedSessions);

            return res.status(200).json({
                success: true,
                message: 'Chat unlocked successfully',
                data: {
                    chat_id: chat_id,
                    unlocked_by: user_id,
                    unlocked_at: new Date().toISOString()
                }
            });

        } catch (error) {
            console.error('Unlock chat error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #31: Lock entire project
    async lockProject(req, res) {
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
            if (project.created_by !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this project'
                });
            }

            // Check if project is already locked
            const sessions = mockStorage.getSessions();
            const existingLock = sessions.find(s => 
                s.resource_id === project_id && 
                s.resource_type === 'project' && 
                s.status === 'locked'
            );

            if (existingLock) {
                return res.status(400).json({
                    success: false,
                    error: 'Project is already locked',
                    data: {
                        locked_by: existingLock.user_id,
                        locked_at: existingLock.locked_at,
                        expires_at: existingLock.expires_at
                    }
                });
            }

            // Create project lock
            const lockExpiry = new Date(Date.now() + this.lockDuration);
            const projectLock = {
                session_id: `lock-${Date.now()}-${user_id}`,
                resource_id: project_id,
                resource_type: 'project',
                user_id: user_id,
                status: 'locked',
                locked_at: new Date().toISOString(),
                expires_at: lockExpiry.toISOString(),
                created_at: new Date().toISOString()
            };

            // Save lock to sessions
            sessions.push(projectLock);
            mockStorage.saveSessions(sessions);

            return res.status(200).json({
                success: true,
                message: 'Project locked successfully',
                data: {
                    project_id: project_id,
                    locked_by: user_id,
                    locked_at: projectLock.locked_at,
                    expires_at: projectLock.expires_at,
                    duration_minutes: 2
                }
            });

        } catch (error) {
            console.error('Lock project error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #32: Unlock project
    async unlockProject(req, res) {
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
            if (project.created_by !== user_id) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied to this project'
                });
            }

            // Find and remove project lock
            const sessions = mockStorage.getSessions();
            const projectLock = sessions.find(s => 
                s.resource_id === project_id && 
                s.resource_type === 'project' && 
                s.status === 'locked'
            );

            if (!projectLock) {
                return res.status(400).json({
                    success: false,
                    error: 'Project is not locked'
                });
            }

            // Remove the lock
            const updatedSessions = sessions.filter(s => s.session_id !== projectLock.session_id);
            mockStorage.saveSessions(updatedSessions);

            return res.status(200).json({
                success: true,
                message: 'Project unlocked successfully',
                data: {
                    project_id: project_id,
                    unlocked_by: user_id,
                    unlocked_at: new Date().toISOString()
                }
            });

        } catch (error) {
            console.error('Unlock project error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // API #9 & #33: Check lock status
    async checkLockStatus(req, res) {
        try {
            const { resource_id } = req.params;
            const user_id = req.user?.user_id;

            if (!resource_id || !user_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: resource_id or user_id'
                });
            }

            // Check for locks on this resource
            const sessions = mockStorage.getSessions();
            const resourceLock = sessions.find(s => 
                s.resource_id === resource_id && 
                s.status === 'locked'
            );

            if (!resourceLock) {
                return res.status(200).json({
                    success: true,
                    data: {
                        resource_id: resource_id,
                        is_locked: false,
                        lock_status: 'unlocked'
                    }
                });
            }

            // Check if lock has expired
            const now = new Date();
            const lockExpiry = new Date(resourceLock.expires_at);
            const isExpired = now > lockExpiry;

            if (isExpired) {
                // Remove expired lock
                const updatedSessions = sessions.filter(s => s.session_id !== resourceLock.session_id);
                mockStorage.saveSessions(updatedSessions);

                return res.status(200).json({
                    success: true,
                    data: {
                        resource_id: resource_id,
                        is_locked: false,
                        lock_status: 'expired',
                        message: 'Lock has expired and been automatically removed'
                    }
                });
            }

            return res.status(200).json({
                success: true,
                data: {
                    resource_id: resource_id,
                    is_locked: true,
                    lock_status: 'locked',
                    locked_by: resourceLock.user_id,
                    locked_at: resourceLock.locked_at,
                    expires_at: resourceLock.expires_at,
                    time_remaining: Math.max(0, lockExpiry - now),
                    resource_type: resourceLock.resource_type
                }
            });

        } catch (error) {
            console.error('Check lock status error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // Clean up expired locks (helper method)
    async cleanupExpiredLocks() {
        try {
            const sessions = mockStorage.getSessions();
            const now = new Date();
            const activeSessions = sessions.filter(s => {
                if (s.status === 'locked' && s.expires_at) {
                    const lockExpiry = new Date(s.expires_at);
                    return now <= lockExpiry;
                }
                return true;
            });

            if (activeSessions.length !== sessions.length) {
                mockStorage.saveSessions(activeSessions);
                console.log(`Cleaned up ${sessions.length - activeSessions.length} expired locks`);
            }
        } catch (error) {
            console.error('Cleanup expired locks error:', error);
        }
    }

    // Check if resource is locked (helper method)
    async isResourceLocked(resource_id) {
        try {
            const sessions = mockStorage.getSessions();
            const resourceLock = sessions.find(s => 
                s.resource_id === resource_id && 
                s.status === 'locked'
            );

            if (!resourceLock) {
                return false;
            }

            // Check if lock has expired
            const now = new Date();
            const lockExpiry = new Date(resourceLock.expires_at);
            
            if (now > lockExpiry) {
                // Remove expired lock
                const updatedSessions = sessions.filter(s => s.session_id !== resourceLock.session_id);
                mockStorage.saveSessions(updatedSessions);
                return false;
            }

            return true;
        } catch (error) {
            console.error('Check if resource locked error:', error);
            return false;
        }
    }
}

module.exports = new SessionController();
