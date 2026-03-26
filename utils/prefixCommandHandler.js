const fs = require('node:fs');
const path = require('node:path');
const { Collection } = require('discord.js');

module.exports = (client) => {
    client.prefixCommands = new Collection();
    const commandsPath = path.join(__dirname, '../prefixCommands');
    
    // Ensure the directory exists
    if (!fs.existsSync(commandsPath)) {
        fs.mkdirSync(commandsPath);
    }

    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        
        // Set a new item in the Collection with the key as the command name and the value as the exported module
        if ('name' in command && 'execute' in command) {
            client.prefixCommands.set(command.name, command);
            
            // Handle aliases if present
            if (command.aliases && Array.isArray(command.aliases)) {
                command.aliases.forEach(alias => {
                    client.prefixCommands.set(alias, command);
                });
            }
        } else {
            console.log(`[WARNING] The prefix command at ${filePath} is missing a required "name" or "execute" property.`);
        }
    }
    console.log(`Successfully loaded ${client.prefixCommands.size} prefix commands.`);
};
