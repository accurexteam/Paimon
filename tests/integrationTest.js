const { Collection } = require('discord.js');
const prefixCommandHandler = require('../utils/prefixCommandHandler');
const messageEvent = require('../events/messageCreate');
const fs = require('node:fs');
const path = require('node:path');

// Mock Client
const client = {
    prefixCommands: new Collection(),
    ws: { ping: 50 },
    // Mock user interaction
    user: { id: 'bot-id' },
    login: () => {}
};

async function runTest() {
    console.log('Testing integration of prefix command system...');

    try {
        // 1. Test loading
        prefixCommandHandler(client);
        console.log(`- Loaded ${client.prefixCommands.size} prefix commands from file system.`);
        
        // Check if expected commands exist
        const commands = ['ping', 'setup', 'p', 'help'];
        commands.forEach(cmd => {
            if (!client.prefixCommands.has(cmd)) {
                throw new Error(`Command ${cmd} was NOT loaded.`);
            }
        });
        console.log('✅ Command loading verified.');

        // 2. Test execution flow (ping)
        const mockMessagePing = {
            content: '?ping',
            author: { bot: false, id: 'user-id' },
            createdTimestamp: Date.now(),
            reply: async (data) => {
                console.log('- Bot replied with embed:', !!data.embeds);
                if (data.embeds && data.embeds[0].data.title === '🏓 Pong!') {
                    return true;
                }
                throw new Error('Ping reply did not match expected title.');
            },
            channel: {
                permissionsFor: () => ({ has: () => true })
            },
            guild: {}
        };

        console.log('- Simulating ?ping message...');
        await messageEvent.execute(mockMessagePing, client);
        console.log('✅ ?ping flow verified.');

        // 3. Test execution flow (variables)
        const mockMessageVars = {
            content: '!p variables',
            author: { bot: false, id: 'user-id' },
            createdTimestamp: Date.now(),
            reply: async (data) => {
                console.log('- Bot replied with embed:', !!data.embeds);
                if (data.embeds && data.embeds[0].data.title === '🧠 Veltrix Variable Matrix') {
                    return true;
                }
                throw new Error('Variables reply did not match expected title.');
            },
            channel: {
                permissionsFor: () => ({ has: () => true })
            },
            guild: {}
        };

        console.log('- Simulating !p variables message...');
        await messageEvent.execute(mockMessageVars, client);
        console.log('✅ !p variables flow verified.');

        console.log('✅ ALL INTEGRATION TESTS PASSED!');
    } catch (error) {
        console.error('❌ Integration test failed:', error.message);
        process.exit(1);
    }
}

runTest();
