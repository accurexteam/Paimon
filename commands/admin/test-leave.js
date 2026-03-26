const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const leaveSchema = require('../../models/leaveSchema');
const { parseVariables } = require('../../utils/variableParser');

module.exports = {
    category: '👋 Leave System',
    usage: '/test-leave',
    examples: ['/test-leave'],
    data: new SlashCommandBuilder()
        .setName('test-leave')
        .setDescription('Test the leave message appearance')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        try {
            const config = leaveSchema.get(interaction.guildId);
            
            if (!config) {
                return interaction.reply({ content: 'Leave system is not configured. Use `/set-leave` first.', ephemeral: true });
            }

            const member = interaction.member;
            const description = parseVariables(config.description, member);
            const title = parseVariables(config.title, member);
            const footerText = parseVariables(config.footer.text, member);

            await interaction.reply({ content: '👋 **Leave Preview Sent!** Check the configured channel.', ephemeral: true });

            const targetChannel = interaction.guild.channels.cache.get(config.channelId) || interaction.channel;

            if (config.type === 'embed') {
                const embed = new EmbedBuilder()
                    .setColor('#FF9F43')
                    .setDescription(description)
                    .setTimestamp();

                if (title) embed.setTitle(title);
                if (config.showAvatar) {
                    embed.setThumbnail(member.user.displayAvatarURL({ dynamic: true }));
                }
                if (config.image) {
                    embed.setImage(config.image);
                }
                if (footerText) {
                    embed.setFooter({ 
                        text: footerText, 
                        iconURL: config.footer.icon || undefined 
                    });
                }

                await targetChannel.send({ embeds: [embed] });

            } else if (config.type === 'text') {
                await targetChannel.send({ content: description });

            } else if (config.type === 'webhook') {
                const webhooks = await targetChannel.fetchWebhooks();
                let webhook = webhooks.find(wh => wh.name === 'Veltrix Leave System');

                if (!webhook) {
                    webhook = await targetChannel.createWebhook({
                        name: 'Veltrix Leave System',
                        avatar: interaction.guild.iconURL(),
                        reason: 'Webhook needed for Leave preview'
                    });
                }

                await webhook.send({
                    content: description,
                    username: member.user.username,
                    avatarURL: member.user.displayAvatarURL({ dynamic: true })
                });
            }

        } catch (error) {
            console.error('Error in test-leave command:', error);
            await interaction.reply({ content: 'There was an error while testing the leave system.', ephemeral: true });
        }
    }
};
