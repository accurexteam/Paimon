const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'p',
    aliases: ['variables', 'vars'],
    description: 'Show all available placeholders/variables',
    async execute(message, args, client) {
        // Special sub-command logic: !p variables
        if (!args[0] || args[0].toLowerCase() !== 'variables') {
            return message.reply({ content: 'Invalid usage. Did you mean `!p variables`?' });
        }

        const variablesEmbed = new EmbedBuilder()
            .setColor('#6C63FF') // Veltrix Purple
            .setTitle('🧠 Veltrix Variable Matrix')
            .setDescription('Use these placeholders in your custom messages for dynamic behavior.')
            .addFields(
                { 
                    name: '👤 User Variables', 
                    value: '`{user.id}` - User ID\n`{user.name}` - Username\n`{user.tag}` - User Tag\n`{user.mention}` - Member Mention\n`{user.avatar}` - Avatar URL\n`{user.nickname}` - Member Nickname\n`{user.createdAt}` - Account Creation\n`{user.joinedAt}` - Server Join Date',
                    inline: false 
                },
                { 
                    name: '🏠 Guild Variables', 
                    value: '`{guild.id}` - Server ID\n`{guild.name}` - Server Name\n`{guild.memberCount}` - Total Members\n`{guild.owner}` - Server Owner Mention\n`{guild.createdAt}` - Server Creation',
                    inline: false 
                },
                { 
                    name: '⚙️ System Variables', 
                    value: '`{random.number}` - Random (1-100)\n`{random.member}` - Random Member Mention',
                    inline: false 
                }
            )
            .setFooter({ text: 'Veltrix Documentation Hub' })
            .setTimestamp();

        await message.reply({ embeds: [variablesEmbed] });
    },
};
