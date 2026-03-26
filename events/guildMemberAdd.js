const { Events, EmbedBuilder, WebhookClient } = require('discord.js');
const guildSchema = require('../models/guildSchema');
const { parseVariables } = require('../utils/variableParser');

module.exports = {
    name: Events.GuildMemberAdd,
    async execute(member) {
        const config = guildSchema.getFeature(member.guild.id, 'welcome');
        
        if (!config || !config.enabled) return;

        const channel = member.guild.channels.cache.get(config.channelId);
        if (!channel) return;

        // Check bot permissions
        const permissions = channel.permissionsFor(member.guild.members.me);
        if (!permissions.has(['SendMessages', 'ViewChannel'])) {
            console.error(`[Welcomer] Missing permissions in channel ${channel.id}`);
            return;
        }

        const description = parseVariables(config.description, member);
        const title = parseVariables(config.title, member);
        const footerText = parseVariables(config.footer.text, member);

        try {
            if (config.type === 'embed') {
                const embed = new EmbedBuilder()
                    .setColor('#6C63FF') // Veltrix Purple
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
                    console.error(`[Welcomer] Missing ManageWebhooks permission to use Webhook mode.`);
                    // Fallback to text if webhook fails due to permissions
                    return await channel.send({ content: description });
                }

                // Find or create webhook
                const webhooks = await channel.fetchWebhooks();
                let webhook = webhooks.find(wh => wh.name === 'Veltrix Welcomer');

                if (!webhook) {
                    webhook = await channel.createWebhook({
                        name: 'Veltrix Welcomer',
                        avatar: member.guild.iconURL(),
                        reason: 'Webhook needed for Welcomer system'
                    });
                }

                await webhook.send({
                    content: description,
                    username: member.user.username,
                    avatarURL: member.user.displayAvatarURL({ dynamic: true })
                });
            }
        } catch (error) {
            console.error('[Welcomer] Error sending message:', error);
        }
    },
};
