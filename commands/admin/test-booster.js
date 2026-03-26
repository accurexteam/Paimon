const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const boosterSchema = require('../../models/boosterSchema');
const { parseVariables } = require('../../utils/variableParser');

module.exports = {
    category: '🚀 Booster System',
    usage: '/test-booster',
    examples: ['/test-booster'],
    data: new SlashCommandBuilder()
        .setName('test-booster')
        .setDescription('Test the booster message appearance')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        try {
            const config = boosterSchema.get(interaction.guildId);
            
            if (!config) {
                return interaction.reply({ content: 'Booster system is not configured. Use `/set-booster` first.', ephemeral: true });
            }

            const member = interaction.member;
            const description = parseVariables(config.description, member);
            const title = parseVariables(config.title, member);
            const footerText = parseVariables(config.footer.text, member);

            await interaction.reply({ content: '🚀 **Booster Preview Sent!** Check the configured channel.', ephemeral: true });

            const targetChannel = interaction.guild.channels.cache.get(config.channelId) || interaction.channel;

            if (config.type === 'embed') {
                const embed = new EmbedBuilder()
                    .setColor('#2ED47A')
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
                let webhook = webhooks.find(wh => wh.name === 'Veltrix Booster System');

                if (!webhook) {
                    webhook = await targetChannel.createWebhook({
                        name: 'Veltrix Booster System',
                        avatar: interaction.guild.iconURL(),
                        reason: 'Webhook needed for Booster preview'
                    });
                }

                await webhook.send({
                    content: description,
                    username: member.user.username,
                    avatarURL: member.user.displayAvatarURL({ dynamic: true })
                });
            }

        } catch (error) {
            console.error('Error in test-booster command:', error);
            await interaction.reply({ content: 'There was an error while testing the booster system.', ephemeral: true });
        }
    }
};
