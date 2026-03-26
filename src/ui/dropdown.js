const { ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require('discord.js');

const createDropdown = (customId, placeholder, options) => {
    // Discord limits Select Menus to 25 options maximum
    const limitedOptions = options.slice(0, 25);
    
    const select = new StringSelectMenuBuilder()
        .setCustomId(customId)
        .setPlaceholder(placeholder)
        .addOptions(
            limitedOptions.map(opt => {
                const option = new StringSelectMenuOptionBuilder()
                    .setLabel(opt.label)
                    .setValue(opt.value);
                if (opt.description) option.setDescription(opt.description);
                if (opt.emoji) option.setEmoji(opt.emoji);
                return option;
            })
        );

    return new ActionRowBuilder().addComponents(select);
};

module.exports = {
    createDropdown
};
