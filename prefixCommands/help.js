const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'help',
    description: 'Show detailed help for prefix commands',
    async execute(message, args, client) {
        const prefix = message.content.charAt(0); // Get the prefix used

        // If a specific command is requested
        if (args[0]) {
            const commandName = args[0].toLowerCase();
            const command = client.prefixCommands.get(commandName);

            if (!command) {
                return message.reply({ content: `Command \`${commandName}\` not found.` });
            }

            const helpEmbed = new EmbedBuilder()
                .setColor('#6C63FF')
                .setTitle(`📖 Command: ${command.name}`)
                .setDescription(command.description || 'No description provided.')
                .addFields(
                    { name: 'Usage', value: `\`${prefix}${command.name} ${command.usage || ''}\``, inline: true },
                    { name: 'Aliases', value: command.aliases ? command.aliases.map(a => `\`${a}\``).join(', ') : 'None', inline: true }
                )
                .setFooter({ text: 'Veltrix Documentation' })
                .setTimestamp();

            return await message.reply({ embeds: [helpEmbed] });
        }

        // General help menu
        const helpEmbed = new EmbedBuilder()
            .setColor('#6C63FF')
            .setTitle('📚 Veltrix Prefix Commands')
            .setDescription('Fast-access commands for quick interactions. For full configuration, use slash (/) commands.')
            .setFooter({ text: 'Veltrix Help System' })
            .setTimestamp();

        // Get unique commands (prevent double-listing aliases)
        const uniqueCommands = [...new Set(client.prefixCommands.values())];
        
        uniqueCommands.forEach(cmd => {
            helpEmbed.addFields({
                name: `\`${prefix}${cmd.name}\``,
                value: cmd.description || 'No description available',
                inline: true
            });
        });

        await message.reply({ embeds: [helpEmbed] });
    },
};
