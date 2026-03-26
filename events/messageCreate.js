const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'messageCreate',
    async execute(message, client) {
        // Ignore bots
        if (message.author.bot) return;

        const prefixes = ['?', '!'];
        let prefix = null;
        for (const p of prefixes) {
            if (message.content.startsWith(p)) {
                prefix = p;
                break;
            }
        }

        if (!prefix) return;

        // Parse command and arguments
        const args = message.content.slice(prefix.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();

        // Get command from client.prefixCommands collection
        const command = client.prefixCommands.get(commandName);

        if (!command) {
            // Optional: Handle unknown commands gracefully
            // For now, just return to keep it silent if no command matches
            return;
        }

        // Check for DM execution if restricted (optional)
        if (command.guildOnly && !message.guild) {
            return message.reply({ content: 'I can\'t execute that command inside DMs!' });
        }

        // Check for required permissions (optional)
        if (command.permissions) {
            const authorPerms = message.channel.permissionsFor(message.author);
            if (!authorPerms || !authorPerms.has(command.permissions)) {
                const errorEmbed = new EmbedBuilder()
                    .setColor('#FF4B4B')
                    .setTitle('Missing Permissions')
                    .setDescription(`You need the \`${command.permissions}\` permission to use this command.`)
                    .setFooter({ text: 'Veltrix Security' });
                return message.reply({ embeds: [errorEmbed] });
            }
        }

        try {
            await command.execute(message, args, client);
        } catch (error) {
            console.error(error);
            const errorEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('Command Error')
                .setDescription('There was an error while executing this command!')
                .setFooter({ text: 'Veltrix Error System' });
            
            await message.reply({ embeds: [errorEmbed] });
        }
    },
};
