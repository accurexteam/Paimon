const { SlashCommandBuilder } = require('discord.js');
const { data } = require('../../src/data/mapper');
const { calculateCharacter } = require('../../src/engine/characterCalc');
const { createEmbed, formatMaterials } = require('../../src/ui/embed');
const { createDropdown } = require('../../src/ui/dropdown');
const { createLevelModal } = require('../../src/ui/modal');
const { createPaginationButtons } = require('../../src/ui/pagination');
const { resolveImage } = require('../../src/ui/imageResolver');

// Element → color map for embeds
const elementColors = {
    Pyro: 0xEF7938,
    Hydro: 0x4CC2F1,
    Electro: 0xAF8EC1,
    Cryo: 0x9FD6E3,
    Dendro: 0xA0C83D,
    Anemo: 0x74C2A8,
    Geo: 0xF0B232
};

// Element → emoji map
const elementEmojis = {
    Pyro: '🔥',
    Hydro: '💧',
    Electro: '⚡',
    Cryo: '❄️',
    Dendro: '🌿',
    Anemo: '🌀',
    Geo: '🪨'
};

module.exports = {
    category: '🎮 Fun / Engagement',
    usage: '/character',
    examples: ['/character'],
    data: new SlashCommandBuilder()
        .setName('character')
        .setDescription('Calculate materials needed for a Genshin character level up'),
        
    async execute(interaction) {
        const elementsRaw = [...new Set(data.characters.map(c => c.element).filter(Boolean))];
        const elementsOpts = elementsRaw.map(e => ({
            label: e,
            value: e,
            emoji: elementEmojis[e] || undefined
        }));
        
        const row = createDropdown('select_element', 'Select an Element...', elementsOpts);
        
        const response = await interaction.reply({
            content: '🌟 **Genshin Character Calculator**\nSelect the character\'s element to begin:',
            components: [row],
            fetchReply: true
        });

        const collector = response.createMessageComponentCollector({
            filter: i => i.user.id === interaction.user.id,
            time: 300_000,
        });

        let selectedElement = null;
        let selectedCharacter = null;
        let pagesCache = {};

        collector.on('collect', async i => {
            try {
                // ── Step 1: Element selected → show character list
                if (i.isStringSelectMenu() && i.customId === 'select_element') {
                    selectedElement = i.values[0];
                    const chars = data.characters
                        .filter(c => c.element === selectedElement)
                        .sort((a, b) => a.name.localeCompare(b.name));

                    const charOpts = chars.slice(0, 25).map(c => ({
                        label: c.name,
                        value: c.name,
                        description: `${c.rarity || 4}★ ${selectedElement}`
                    }));
                    
                    const charRow = createDropdown('select_character', 'Select a Character...', charOpts);
                    
                    await i.update({
                        content: `${elementEmojis[selectedElement] || '✨'} Element: **${selectedElement}**\nNow select a character:`,
                        components: [charRow]
                    });
                }
                // ── Step 2: Character selected → show level modal
                else if (i.isStringSelectMenu() && i.customId === 'select_character') {
                    selectedCharacter = i.values[0];
                    const modal = createLevelModal('char_level_modal', `Levels for ${selectedCharacter}`, '1', '90');
                    await i.showModal(modal);

                    try {
                        const submitted = await i.awaitModalSubmit({
                            time: 120_000,
                            filter: mi => mi.user.id === interaction.user.id && mi.customId === 'char_level_modal'
                        });

                        const cur = parseInt(submitted.fields.getTextInputValue('currentLevel'), 10);
                        const tgt = parseInt(submitted.fields.getTextInputValue('targetLevel'), 10);

                        if (isNaN(cur) || isNaN(tgt) || cur < 1 || tgt > 90 || cur >= tgt) {
                            return submitted.reply({
                                content: '❌ Invalid level range. Current must be < Target, range 1–90.',
                                ephemeral: true
                            });
                        }

                        const calcResult = calculateCharacter(selectedCharacter, cur, tgt);
                        if (!calcResult) {
                            return submitted.reply({
                                content: `❌ Could not calculate for **${selectedCharacter}**.`,
                                ephemeral: true
                            });
                        }

                        const color = elementColors[calcResult.element] || 0x6C63FF;
                        const img = resolveImage(calcResult.name, 'character');

                        const makeEmbed = (pageTitle, desc, fields = []) => {
                            return createEmbed({
                                title: `${elementEmojis[calcResult.element] || '✨'} ${calcResult.name}  •  Lv ${cur} ➜ ${tgt}  (${pageTitle})`,
                                description: desc || null,
                                color,
                                thumbnailPath: img ? img.name : null,
                                fields
                            });
                        };

                        pagesCache = {
                            overview: makeEmbed('Overview',
                                `**${calcResult.rarity}★ ${calcResult.element}** character\n\nUse the buttons below to browse detailed breakdowns.`),
                            materials: makeEmbed('Materials', formatMaterials(calcResult.materials)),
                            ascension: makeEmbed('Ascension', formatMaterials(calcResult.ascensionMaterials)),
                            stats: makeEmbed('Stats', null, [
                                { name: '❤️ HP', value: `\`${calcResult.stats.hp.current}\` ➜ \`${calcResult.stats.hp.target}\`  (+${calcResult.stats.hp.diff})`, inline: true },
                                { name: '⚔️ ATK', value: `\`${calcResult.stats.atk.current}\` ➜ \`${calcResult.stats.atk.target}\`  (+${calcResult.stats.atk.diff})`, inline: true }
                            ])
                        };

                        const files = img ? [{ attachment: img.path, name: img.name }] : [];

                        await submitted.update({
                            content: '',
                            embeds: [pagesCache.overview],
                            components: [createPaginationButtons('page_overview')],
                            files
                        });
                    } catch {
                        // modal timed out — silently ignore
                    }
                }
                // ── Pagination buttons
                else if (i.isButton() && i.customId.startsWith('page_')) {
                    const pageKey = i.customId.replace('page_', '');
                    if (pagesCache[pageKey]) {
                        await i.update({
                            embeds: [pagesCache[pageKey]],
                            components: [createPaginationButtons(i.customId)]
                        });
                    } else {
                        await i.deferUpdate();
                    }
                }
            } catch (err) {
                console.error('Character command interaction error:', err);
            }
        });

        collector.on('end', () => {
            pagesCache = {};
        });
    }
};
