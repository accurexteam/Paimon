const { Events, EmbedBuilder } = require('discord.js');
const guildSchema = require('../models/guildSchema');
const { parseVariables } = require('../utils/variableParser');

module.exports = {
    name: Events.GuildMemberUpdate,
    async execute(oldMember, newMember) {
        // Detect if user started boosting
        const wasBoosting = oldMember.premiumSince;
        const isBoosting = newMember.premiumSince;

        if (!wasBoosting && isBoosting) {
            const config = guildSchema.getFeature(newMember.guild.id, 'booster');
            
            if (!config || !config.enabled) return;

            const channel = newMember.guild.channels.cache.get(config.channelId);
            if (!channel) return;

            // Check bot permissions
            const permissions = channel.permissionsFor(newMember.guild.members.me);
            if (!permissions || !permissions.has(['SendMessages', 'ViewChannel'])) {
                console.error(`[Booster System] Missing permissions in channel ${channel.id}`);
                return;
            }

            const description = parseVariables(config.description, newMember);
            const title = parseVariables(config.title, newMember);
            const footerText = parseVariables(config.footer.text, newMember);

            try {
                if (config.type === 'embed') {
                    const embed = new EmbedBuilder()
                        .setColor('#2ED47A') // Performance Green for boosters
                        .setDescription(description)
                        .setTimestamp();

                    if (title) embed.setTitle(title);
                    if (config.showAvatar) {
                        embed.setThumbnail(newMember.user.displayAvatarURL({ dynamic: true }));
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
                        console.error(`[Booster System] Missing ManageWebhooks permission to use Webhook mode.`);
                        return await channel.send({ content: description });
                    }

                    const webhooks = await channel.fetchWebhooks();
                    let webhook = webhooks.find(wh => wh.name === 'Veltrix Booster System');

                    if (!webhook) {
                        webhook = await channel.createWebhook({
                            name: 'Veltrix Booster System',
                            avatar: newMember.guild.iconURL(),
                            reason: 'Webhook needed for Booster system'
                        });
                    }

                    await webhook.send({
                        content: description,
                        username: newMember.user.username,
                        avatarURL: newMember.user.displayAvatarURL({ dynamic: true })
                    });
                }
            } catch (error) {
                console.error('[Booster System] Error sending message:', error);
            }
        }
    },
};
