const { SlashCommandBuilder } = require('discord.js');
const helpBuilder = require('../../utils/helpBuilder');

module.exports = {
    category: '🛠 Utility',
    usage: '/help [command]',
    examples: ['/help', '/help command:ping'],
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Get help with Paimon\'s commands')
        .addStringOption(option =>
            option.setName('command')
                .setDescription('Get detailed help for a specific command')
                .setRequired(false)),

    async execute(interaction) {
        const commandName = interaction.options.getString('command');
        const { client } = interaction;

        // ── 1. Detail View for a specific command ──
        if (commandName) {
            const command = client.commands.get(commandName.toLowerCase());
            if (!command) {
                return interaction.reply({ 
                    content: `Paimon couldn't find a command named \`${commandName}\`! 😢 Are you sure you spelled it right?`, 
                    ephemeral: true 
                });
            }
            return interaction.reply({ embeds: [helpBuilder.buildDetailEmbed(command)] });
        }

        // ── 2. Main Help Menu ──
        const mainEmbed = helpBuilder.buildMainMenu(client);
        const actionRow = helpBuilder.buildActionRow();

        const response = await interaction.reply({
            embeds: [mainEmbed],
            components: [actionRow],
            fetchReply: true
        });

        // ── 3. Command Collector for Interactions ──
        const collector = response.createMessageComponentCollector({
            filter: i => i.user.id === interaction.user.id,
            time: 60000 // 1 minute timeout
        });

        collector.on('collect', async i => {
            if (i.customId === 'help_category_select') {
                const selectedCategory = i.values[0];
                const commands = Array.from(client.commands.values());
                
                const categoryEmbed = helpBuilder.buildCategoryEmbed(client, selectedCategory, commands);
                const updatedRow = helpBuilder.buildActionRow(selectedCategory);

                await i.update({
                    embeds: [categoryEmbed],
                    components: [updatedRow]
                });
            }
        });

        collector.on('end', () => {
            // Disable the menu when timeout
            const disabledRow = helpBuilder.buildActionRow();
            disabledRow.components[0].setDisabled(true);
            
            interaction.editReply({ components: [disabledRow] }).catch(() => {});
        });
    },
};
