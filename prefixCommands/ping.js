const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'ping',
    description: 'Show bot latency',
    async execute(message, args, client) {
        const pingEmbed = new EmbedBuilder()
            .setColor('#6C63FF') // Veltrix Purple
            .setTitle('🏓 Pong!')
            .addFields(
                { name: 'Bot Latency', value: `\`${Math.round(client.ws.ping)}ms\``, inline: true },
                { name: 'API Latency', value: `\`${Date.now() - message.createdTimestamp}ms\``, inline: true }
            )
            .setFooter({ text: 'Veltrix Performance' })
            .setTimestamp();

        await message.reply({ embeds: [pingEmbed] });
    },
};
