const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'setup',
    description: 'Suggest slash command usage for configuration',
    async execute(message, args, client) {
        const setupEmbed = new EmbedBuilder()
            .setColor('#3BA7FF') // Electric Blue
            .setTitle('🚀 Quick Setup Guide')
            .setDescription('To configure Veltrix settings like greeting, leave messages, or logs, please use our interactive slash commands.')
            .addFields(
                { name: 'Welcome Messages', value: 'Use `/set welcome` to get started.', inline: false },
                { name: 'Logging System', value: 'Use `/set logs` to enable audit logs.', inline: false },
                { name: 'Moderation', value: 'Use `/mod config` for auto-mod settings.', inline: false }
            )
            .setFooter({ text: 'Veltrix Hybrid System' })
            .setTimestamp();

        await message.reply({ embeds: [setupEmbed] });
    },
};
