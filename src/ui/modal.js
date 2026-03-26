const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

const createLevelModal = (customId, title = "Enter Levels", defaultCurrent = "1", defaultTarget = "90") => {
    const modal = new ModalBuilder()
        .setCustomId(customId)
        .setTitle(title);

    const currentLevelInput = new TextInputBuilder()
        .setCustomId('currentLevel')
        .setLabel("Current Level (1-90)")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMinLength(1)
        .setMaxLength(2)
        .setValue(defaultCurrent)
        .setPlaceholder("e.g. 1");

    const targetLevelInput = new TextInputBuilder()
        .setCustomId('targetLevel')
        .setLabel("Target Level (1-90)")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMinLength(1)
        .setMaxLength(2)
        .setValue(defaultTarget)
        .setPlaceholder("e.g. 90");

    const firstActionRow = new ActionRowBuilder().addComponents(currentLevelInput);
    const secondActionRow = new ActionRowBuilder().addComponents(targetLevelInput);

    modal.addComponents(firstActionRow, secondActionRow);

    return modal;
};

module.exports = {
    createLevelModal
};
