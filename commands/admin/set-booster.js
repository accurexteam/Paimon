const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');
const guildSchema = require('../../models/guildSchema');

module.exports = {
    category: '🚀 Booster System',
    usage: '/set-booster channel:#announcements type:Embed description:Thanks for boosting {user.name}!',
    examples: ['/set-booster channel:#announcements type:Embed description:Thanks for boosting {user.name}!'],
    data: new SlashCommandBuilder()
        .setName('set-booster')
        .setDescription('Configure the server booster message system')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('The channel to send booster messages to')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true))
        .addStringOption(option =>
            option.setName('type')
                .setDescription('The type of message to send')
                .setRequired(true)
                .addChoices(
                    { name: 'Embed', value: 'embed' },
                    { name: 'Plain Text', value: 'text' },
                    { name: 'Webhook', value: 'webhook' }
                ))
        .addStringOption(option =>
            option.setName('description')
                .setDescription('The booster message content (use {user.name}, {guild.name}, etc.)')
                .setRequired(true))
        .addBooleanOption(option =>
            option.setName('enabled')
                .setDescription('Whether the booster system is enabled')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('title')
                .setDescription('The title for the embed (Embed type only)')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('footer_text')
                .setDescription('Footer text for the embed (Embed type only)')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('footer_icon')
                .setDescription('Footer icon URL (Embed type only)')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('image')
                .setDescription('Main image/GIF URL (Embed type only)')
                .setRequired(false))
        .addBooleanOption(option =>
            option.setName('show_avatar')
                .setDescription('Whether to show the user avatar in the thumbnail (Embed type only)')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        try {
            const guildId = interaction.guildId;
            const channel = interaction.options.getChannel('channel');
            const type = interaction.options.getString('type');
            const description = interaction.options.getString('description');
            const enabled = interaction.options.getBoolean('enabled') ?? true;
            const title = interaction.options.getString('title') || '';
            const footerText = interaction.options.getString('footer_text') || '';
            const footerIcon = interaction.options.getString('footer_icon') || '';
            const image = interaction.options.getString('image') || '';
            const showAvatar = interaction.options.getBoolean('show_avatar') ?? true;

            // Validate URLs if provided
            const urlRegex = /^(https?:\/\/.*\.(?:png|jpg|jpeg|gif|webp))$/i;
            if (footerIcon && !urlRegex.test(footerIcon)) {
                return interaction.reply({ content: 'Invalid Footer Icon URL. Please provide a direct image link.', ephemeral: true });
            }
            if (image && !urlRegex.test(image)) {
                return interaction.reply({ content: 'Invalid Image/GIF URL. Please provide a direct link.', ephemeral: true });
            }

            const config = {
                enabled,
                channelId: channel.id,
                type,
                title,
                description,
                footer: {
                    text: footerText,
                    icon: footerIcon
                },
                image,
                showAvatar
            };

            guildSchema.setFeature(guildId, 'booster', config);


            const statusEmbed = new EmbedBuilder()
                .setTitle('🚀 Booster System Configured')
                .setColor('#6C63FF') // Veltrix Purple
                .setDescription(`Successfully ${enabled ? 'enabled' : 'disabled'} and configured the booster system.`)
                .addFields(
                    { name: 'Channel', value: `<#${channel.id}>`, inline: true },
                    { name: 'Type', value: type.charAt(0).toUpperCase() + type.slice(1), inline: true },
                    { name: 'Enabled', value: enabled ? '✅' : '❌', inline: true }
                )
                .setFooter({ text: 'Veltrix • Modern Systems Programming' })
                .setTimestamp();

            await interaction.reply({ embeds: [statusEmbed] });

        } catch (error) {
            console.error('Error in set-booster command:', error);
            await interaction.reply({ content: 'There was an error while configuring the booster system.', ephemeral: true });
        }
    }
};
