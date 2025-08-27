#!/usr/bin/env node

/**
 * Test script for Green Services
 * This script tests the basic functionality of all Green Services controllers
 */

const chatController = require('../src/services/green-services/chat-controller');
const projectController = require('../src/services/green-services/project-controller');
const kbController = require('../src/services/green-services/kb-controller');
const instructionController = require('../src/services/green-services/instruction-controller');
const fileController = require('../src/services/green-services/file-controller');
const sessionController = require('../src/services/green-services/session-controller');
const validationController = require('../src/services/green-services/validation-controller');
const historyController = require('../src/services/green-services/history-controller');
const mockStorage = require('../src/database/mock-storage');

// Mock request and response objects
const createMockReq = (body = {}, params = {}, user = null) => ({
    body,
    params,
    user: user || {
        user_id: 'PGM-346789/AY',
        full_name: 'Amit Yadav',
        assigned_groups: ['DGP/1-893267/MK']
    }
});

const createMockRes = () => {
    const res = {
        status: (code) => {
            res.statusCode = code;
            return res;
        },
        json: (data) => {
            res.data = data;
            return res;
        }
    };
    return res;
};

async function testGreenServices() {
    console.log('🚀 Testing Green Services...\n');

    try {
        // Test 1: Create Project
        console.log('📋 Test 1: Creating Project...');
        const projectReq = createMockReq({
            project_name: 'Test Project',
            project_description: 'A test project for Green Services',
            group_id: 'DGP/1-893267/MK'
        });
        const projectRes = createMockRes();
        await projectController.createProject(projectReq, projectRes);
        
        if (projectRes.statusCode === 201) {
            console.log('✅ Project created successfully:', projectRes.data.data.project_id);
        } else {
            console.log('❌ Project creation failed:', projectRes.data);
        }

        // Test 2: Create Group Chat
        console.log('\n💬 Test 2: Creating Group Chat...');
        const groupChatReq = createMockReq({
            group_id: 'DGP/1-893267/MK',
            initial_message: 'Hello from group chat!'
        });
        const groupChatRes = createMockRes();
        await chatController.createGroupChat(groupChatReq, groupChatRes);
        
        if (groupChatRes.statusCode === 201) {
            console.log('✅ Group chat created successfully:', groupChatRes.data.data.chat_id);
        } else {
            console.log('❌ Group chat creation failed:', groupChatRes.data);
        }

        // Test 3: Create Project Chat
        console.log('\n🏗️ Test 3: Creating Project Chat...');
        const projectChatReq = createMockReq({
            project_id: projectRes.data?.data?.project_id || 'PRJ-936921/DGP-1/AY',
            initial_message: 'Hello from project chat!'
        });
        const projectChatRes = createMockRes();
        await chatController.createProjectChat(projectChatReq, projectChatRes);
        
        if (projectChatRes.statusCode === 201) {
            console.log('✅ Project chat created successfully:', projectChatRes.data.data.chat_id);
        } else {
            console.log('❌ Project chat creation failed:', projectChatRes.data);
        }

        // Test 4: Upload Knowledge Base
        console.log('\n📚 Test 4: Uploading Knowledge Base...');
        const kbReq = createMockReq({
            project_id: projectRes.data?.data?.project_id || 'PRJ-936921/DGP-1/AY',
            kb_name: 'Test Knowledge Base',
            kb_description: 'A test knowledge base',
            file_type: 'pdf'
        });
        const kbRes = createMockRes();
        await kbController.uploadKnowledgeBase(kbReq, kbRes);
        
        if (kbRes.statusCode === 201) {
            console.log('✅ Knowledge base uploaded successfully:', kbRes.data.data.kb_id);
        } else {
            console.log('❌ Knowledge base upload failed:', kbRes.data);
        }

        // Test 5: Create Instruction
        console.log('\n📝 Test 5: Creating Instruction...');
        const instructionReq = createMockReq({
            kb_id: kbRes.data?.data?.kb_id || 'kwb-360199/PRJ-936921/DGP-1/AY',
            instruction_name: 'Test Instruction',
            instruction_content: 'This is a test instruction for the knowledge base.'
        });
        const instructionRes = createMockRes();
        await instructionController.createInstruction(instructionReq, instructionRes);
        
        if (instructionRes.statusCode === 201) {
            console.log('✅ Instruction created successfully:', instructionRes.data.data.instruction_id);
        } else {
            console.log('❌ Instruction creation failed:', instructionRes.data);
        }

        // Test 6: Upload File
        console.log('\n📁 Test 6: Uploading File...');
        const fileReq = createMockReq({
            chat_id: groupChatRes.data?.data?.chat_id || 'cha-766081/DGP-1/AY',
            file_name: 'test-file.pdf',
            file_type: 'pdf',
            file_size: 1024
        });
        const fileRes = createMockRes();
        await fileController.uploadFile(fileReq, fileRes);
        
        if (fileRes.statusCode === 201) {
            console.log('✅ File uploaded successfully:', fileRes.data.data.file_id);
        } else {
            console.log('❌ File upload failed:', fileRes.data);
        }

        // Test 7: Check Lock Status
        console.log('\n🔒 Test 7: Checking Lock Status...');
        const lockReq = createMockReq({}, {
            resource_id: groupChatRes.data?.data?.chat_id || 'cha-766081/DGP-1/AY'
        });
        const lockRes = createMockRes();
        await sessionController.checkLockStatus(lockReq, lockRes);
        
        if (lockRes.statusCode === 200) {
            console.log('✅ Lock status checked successfully:', lockRes.data.data.is_locked);
        } else {
            console.log('❌ Lock status check failed:', lockRes.data);
        }

        // Test 8: Get Statistics
        console.log('\n📊 Test 8: Getting Statistics...');
        const stats = mockStorage.getStats();
        console.log('✅ Mock storage statistics:', stats);

        console.log('\n🎉 Green Services testing completed!');
        console.log('\n📋 Summary of created resources:');
        console.log(`- Projects: ${stats.projects}`);
        console.log(`- Chats: ${stats.chats}`);
        console.log(`- Knowledge Bases: ${stats.knowledgeBases}`);
        console.log(`- Instructions: ${stats.instructions}`);
        console.log(`- Files: ${stats.files}`);
        console.log(`- Histories: ${stats.histories}`);

    } catch (error) {
        console.error('❌ Test failed with error:', error);
    }
}

// Run the test
if (require.main === module) {
    testGreenServices();
}

module.exports = { testGreenServices };
