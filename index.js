require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, GatewayIntentBits } = require('discord.js');

// Initialize the Discord client with necessary intents
const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildPresences
    ] 
});

// Setup bot configuration


// Setup commands collection
client.commands = new Collection();

// Execute handler loaders
const handlersPath = path.join(__dirname, 'utils');
const commandHandlerPath = path.join(handlersPath, 'commandHandler.js');
const prefixCommandHandlerPath = path.join(handlersPath, 'prefixCommandHandler.js');
const eventHandlerPath = path.join(handlersPath, 'eventHandler.js');

require(commandHandlerPath)(client);
require(prefixCommandHandlerPath)(client);
require(eventHandlerPath)(client);

// Final Error Handling for Production Safety
process.on('unhandledRejection', (reason, promise) => {
    console.error(' [ANTI-CRASH] Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err, origin) => {
    console.error(' [ANTI-CRASH] Uncaught Exception:', err);
});

// Log in to Discord
client.login(process.env.TOKEN);

