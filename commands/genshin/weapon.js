const { SlashCommandBuilder } = require('discord.js');
const { data } = require('../../src/data/mapper');
const { calculateWeapon } = require('../../src/engine/weaponCalc');
const { createEmbed, formatMaterials } = require('../../src/ui/embed');
const { createDropdown } = require('../../src/ui/dropdown');
const { createLevelModal } = require('../../src/ui/modal');
const { createPaginationButtons } = require('../../src/ui/pagination');
const { resolveImage } = require('../../src/ui/imageResolver');

// Rarity → embed color
const rarityColors = {
    1: 0x72778B,
    2: 0x2A9D5C,
    3: 0x5180CC,
    4: 0xA256E1,
    5: 0xC0943D
};

module.exports = {
    category: '🎮 Fun / Engagement',
    usage: '/weapon',
    examples: ['/weapon'],
    data: new SlashCommandBuilder()
        .setName('weapon')
        .setDescription('Calculate materials needed for a Genshin weapon level up'),
        
    async execute(interaction) {
        const typesRaw = [...new Set(data.weapons.map(w => w.type).filter(Boolean))];
        const typeEmojis = { Sword: '🗡️', Claymore: '⚔️', Polearm: '🔱', Bow: '🏹', Catalyst: '📖' };
        const typesOpts = typesRaw.map(t => ({
            label: t,
            value: t,
            emoji: typeEmojis[t] || undefined
        }));
        
        const row = createDropdown('select_wtype', 'Select a Weapon Type...', typesOpts);
        
        const response = await interaction.reply({
            content: '⚔️ **Genshin Weapon Calculator**\nSelect the weapon type to begin:',
            components: [row],
            fetchReply: true
        });

        const collector = response.createMessageComponentCollector({
            filter: i => i.user.id === interaction.user.id,
            time: 300_000,
        });

        let selectedType = null;
        let selectedWeapon = null;
        let pagesCache = {};

        collector.on('collect', async i => {
            try {
                // ── Step 1: Weapon type selected → show weapon list
                if (i.isStringSelectMenu() && i.customId === 'select_wtype') {
                    selectedType = i.values[0];
                    const weapons = data.weapons
                        .filter(w => w.type === selectedType)
                        .sort((a, b) => (b.rarity || 0) - (a.rarity || 0))
                        .slice(0, 25);
                    
                    const wOpts = weapons.map(w => ({
                        label: w.name,
                        value: w.name,
                        description: `${'★'.repeat(w.rarity || 1)}`
                    }));
                    
                    const wRow = createDropdown('select_weapon', 'Select a Weapon...', wOpts);
                    
                    await i.update({
                        content: `${typeEmojis[selectedType] || '⚔️'} Type: **${selectedType}**\nNow select a weapon:`,
                        components: [wRow]
                    });
                }
                // ── Step 2: Weapon selected → show level modal
                else if (i.isStringSelectMenu() && i.customId === 'select_weapon') {
                    selectedWeapon = i.values[0];
                    const wData = data.weapons.find(w => w.name === selectedWeapon);
                    const maxLvl = wData && wData.rarity <= 2 ? '70' : '90';
                    
                    const modal = createLevelModal('weap_level_modal', `Levels for ${selectedWeapon}`, '1', maxLvl);
                    await i.showModal(modal);

                    try {
                        const submitted = await i.awaitModalSubmit({
                            time: 120_000,
                            filter: mi => mi.user.id === interaction.user.id && mi.customId === 'weap_level_modal'
                        });

                        const cur = parseInt(submitted.fields.getTextInputValue('currentLevel'), 10);
                        const tgt = parseInt(submitted.fields.getTextInputValue('targetLevel'), 10);
                        const maxLevel = wData && wData.rarity <= 2 ? 70 : 90;

                        if (isNaN(cur) || isNaN(tgt) || cur < 1 || tgt > maxLevel || cur >= tgt) {
                            return submitted.reply({
                                content: `❌ Invalid level range. Current must be < Target, range 1–${maxLevel}.`,
                                ephemeral: true
                            });
                        }

                        const calcResult = calculateWeapon(selectedWeapon, cur, tgt);
                        if (!calcResult) {
                            return submitted.reply({
                                content: `❌ Could not calculate for **${selectedWeapon}**.`,
                                ephemeral: true
                            });
                        }

                        const color = rarityColors[calcResult.rarity] || 0x6C63FF;
                        const img = resolveImage(calcResult.name, 'weapon');

                        const makeEmbed = (pageTitle, desc, fields = []) => {
                            return createEmbed({
                                title: `${typeEmojis[calcResult.type] || '⚔️'} ${calcResult.name}  •  Lv ${cur} ➜ ${tgt}  (${pageTitle})`,
                                description: desc || null,
                                color,
                                thumbnailPath: img ? img.name : null,
                                fields
                            });
                        };

                        pagesCache = {
                            overview: makeEmbed('Overview',
                                `**${'★'.repeat(calcResult.rarity || 1)} ${calcResult.type}**\n\nUse the buttons below to browse detailed breakdowns.`),
                            materials: makeEmbed('Materials', formatMaterials(calcResult.materials)),
                            ascension: makeEmbed('Ascension', formatMaterials(calcResult.ascensionMaterials)),
                            stats: makeEmbed('Stats', null, [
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
                        // modal timed out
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
                console.error('Weapon command interaction error:', err);
            }
        });

        collector.on('end', () => {
            pagesCache = {};
        });
    }
};
