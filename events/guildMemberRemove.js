const { Events, EmbedBuilder } = require('discord.js');
const guildSchema = require('../models/guildSchema');
const { parseVariables } = require('../utils/variableParser');

module.exports = {
    name: Events.GuildMemberRemove,
    async execute(member) {
        const config = guildSchema.getFeature(member.guild.id, 'leave');
        
        if (!config || !config.enabled) return;

        const channel = member.guild.channels.cache.get(config.channelId);
        if (!channel) return;

        // Check bot permissions
        const permissions = channel.permissionsFor(member.guild.members.me);
        if (!permissions || !permissions.has(['SendMessages', 'ViewChannel'])) {
            console.error(`[Leave System] Missing permissions in channel ${channel.id}`);
            return;
        }

        const description = parseVariables(config.description, member);
        const title = parseVariables(config.title, member);
        const footerText = parseVariables(config.footer.text, member);

        try {
            if (config.type === 'embed') {
                const embed = new EmbedBuilder()
                    .setColor('#FF9F43') // Warning Orange for leave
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

                await channel.send({ embeds: [embed] });

            } else if (config.type === 'text') {
                await channel.send({ content: description });

            } else if (config.type === 'webhook') {
                if (!permissions.has('ManageWebhooks')) {
                    console.error(`[Leave System] Missing ManageWebhooks permission to use Webhook mode.`);
                    return await channel.send({ content: description });
                }

                const webhooks = await channel.fetchWebhooks();
                let webhook = webhooks.find(wh => wh.name === 'Veltrix Leave System');

                if (!webhook) {
                    webhook = await channel.createWebhook({
                        name: 'Veltrix Leave System',
                        avatar: member.guild.iconURL(),
                        reason: 'Webhook needed for Leave system'
                    });
                }

                await webhook.send({
                    content: description,
                    username: member.user.username,
                    avatarURL: member.user.displayAvatarURL({ dynamic: true })
                });
            }
        } catch (error) {
            console.error('[Leave System] Error sending message:', error);
        }
    },
};
