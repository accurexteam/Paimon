const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const createPaginationButtons = (currentPageId) => {
    const row = new ActionRowBuilder();

    const pages = [
        { id: 'page_overview', label: 'Overview', emoji: '📊' },
        { id: 'page_materials', label: 'Materials', emoji: '🎒' },
        { id: 'page_ascension', label: 'Ascension', emoji: '✨' },
        { id: 'page_stats', label: 'Stats', emoji: '📈' }
    ];

    pages.forEach(page => {
        row.addComponents(
            new ButtonBuilder()
                .setCustomId(page.id)
                .setLabel(page.label)
                .setEmoji(page.emoji)
                .setStyle(page.id === currentPageId ? ButtonStyle.Primary : ButtonStyle.Secondary)
                .setDisabled(page.id === currentPageId)
        );
    });

    return row;
};

module.exports = {
    createPaginationButtons
};
