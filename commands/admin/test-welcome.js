const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const welcomeSchema = require('../../models/welcomeSchema');
const { parseVariables } = require('../../utils/variableParser');

module.exports = {
    category: '🎉 Welcomer',
    usage: '/test-welcome',
    examples: ['/test-welcome'],
    data: new SlashCommandBuilder()
        .setName('test-welcome')
        .setDescription('Test the welcome message appearance')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        try {
            const config = welcomeSchema.get(interaction.guildId);
            
            if (!config) {
                return interaction.reply({ content: 'Welcomer system is not configured. Use `/set-welcome` first.', ephemeral: true });
            }

            const member = interaction.member;
            const description = parseVariables(config.description, member);
            const title = parseVariables(config.title, member);
            const footerText = parseVariables(config.footer.text, member);

            await interaction.reply({ content: '✨ **Welcomer Preview Sent!** Check the configured channel (or see below if you are debugging).', ephemeral: true });

            const targetChannel = interaction.guild.channels.cache.get(config.channelId) || interaction.channel;

            if (config.type === 'embed') {
                const embed = new EmbedBuilder()
                    .setColor('#6C63FF')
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
                let webhook = webhooks.find(wh => wh.name === 'Veltrix Welcomer');

                if (!webhook) {
                    webhook = await targetChannel.createWebhook({
                        name: 'Veltrix Welcomer',
                        avatar: interaction.guild.iconURL(),
                        reason: 'Webhook needed for Welcomer preview'
                    });
                }

                await webhook.send({
                    content: description,
                    username: member.user.username,
                    avatarURL: member.user.displayAvatarURL({ dynamic: true })
                });
            }

        } catch (error) {
            console.error('Error in test-welcome command:', error);
            await interaction.reply({ content: 'There was an error while testing the welcome system.', ephemeral: true });
        }
    }
};
