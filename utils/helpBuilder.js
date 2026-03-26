const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

/**
 * Utility to build help-related embeds and components with Veltrix aesthetics.
 */
class HelpBuilder {
    constructor() {
        this.colors = {
            primary: '#6C63FF', // Veltrix Purple
            background: '#0B0D13',
            surface: '#111318',
            accent: '#3BA7FF' // Electric Blue
        };
        
        this.categories = [
            { name: '⚙️ Setup', description: 'Configure bot settings and tools', emoji: '⚙️' },
            { name: '🎉 Welcomer', description: 'Setup and manage welcome messages', emoji: '🎉' },
            { name: '💰 Economy', description: 'Gems, rewards, and shop (Coming soon!)', emoji: '💰' },
            { name: '🎮 Fun / Engagement', description: 'Games, Genshin tools, and more', emoji: '🎮' },
            { name: '🛠 Utility', description: 'General purpose bot commands', emoji: '🛠' }
        ];
    }

    /**
     * Builds the main help menu embed.
     */
    buildMainMenu(client) {
        const embed = new EmbedBuilder()
            .setTitle('✨ Paimon Help Menu')
            .setColor(this.colors.primary)
            .setThumbnail(client.user.displayAvatarURL())
            .setDescription(
                'Hi there! Paimon is here to help you navigate the world! 🌟\n' +
                'Select a category from the dropdown below to explore my powers.'
            )
            .addFields(
                this.categories.map(cat => ({
                    name: `${cat.emoji} ${cat.name}`,
                    value: cat.description,
                    inline: true
                }))
            )
            .setFooter({ text: 'Veltrix • Modern Developer Aesthetic', iconURL: client.user.displayAvatarURL() })
            .setTimestamp();

        return embed;
    }

    /**
     * Builds an embed for a specific category.
     */
    buildCategoryEmbed(client, categoryName, commands) {
        const category = this.categories.find(c => c.name === categoryName);
        const filteredCommands = commands.filter(cmd => cmd.category === categoryName);

        const embed = new EmbedBuilder()
            .setTitle(`${category?.emoji || '📁'} ${categoryName} Commands`)
            .setColor(this.colors.primary)
            .setDescription(category?.description || 'List of commands in this category.')
            .setFooter({ text: `Page • Use /help <command> for details` })
            .setTimestamp();

        if (filteredCommands.length > 0) {
            filteredCommands.forEach(cmd => {
                embed.addFields({
                    name: `\`/${cmd.data.name}\``,
                    value: cmd.data.description || 'No description available.',
                    inline: true
                });
            });
        } else {
            embed.setDescription('No commands found in this category yet! Paimon is still learning. 🍰');
        }

        return embed;
    }

    /**
     * Builds a detailed embed for a single command.
     */
    buildDetailEmbed(command) {
        const embed = new EmbedBuilder()
            .setTitle(`📖 Command: ${command.data.name}`)
            .setColor(this.colors.accent)
            .setDescription(command.data.description || 'No description provided.')
            .addFields(
                { name: '📂 Category', value: command.category || 'Uncategorized', inline: true },
                { name: '⌨️ Usage', value: `\`${command.usage || `/${command.data.name}`}\``, inline: true }
            );

        if (command.examples && command.examples.length > 0) {
            embed.addFields({ name: '🌟 Examples', value: command.examples.map(ex => `\`${ex}\``).join('\n') });
        }

        embed.setFooter({ text: 'Paimon • Your Helpful Guide' }).setTimestamp();
        return embed;
    }

    /**
     * Builds the select menu for category navigation.
     */
    buildActionRow(selectedCategory = null) {
        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('help_category_select')
            .setPlaceholder('Explore a category...')
            .addOptions(
                this.categories.map(cat => ({
                    label: cat.name,
                    description: cat.description,
                    value: cat.name,
                    emoji: cat.emoji,
                    default: cat.name === selectedCategory
                }))
            );

        return new ActionRowBuilder().addComponents(selectMenu);
    }
}

module.exports = new HelpBuilder();
