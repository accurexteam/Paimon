const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

function parseDuration(durationStr) {
    const match = durationStr.match(/^(\d+)([smh])$/i);
    if (!match) return null;
    const value = parseInt(match[1], 10);
    const unit = match[2].toLowerCase();
    
    switch (unit) {
        case 's': return value * 1000;
        case 'm': return value * 60 * 1000;
        case 'h': return value * 60 * 60 * 1000;
        default: return null;
    }
}

module.exports = {
    category: '🎮 Fun / Engagement',
    usage: '/gwy prize:Nitro duration:1h winners:1',
    examples: ['/gwy prize:Nitro duration:1h winners:1'],
    data: new SlashCommandBuilder()
        .setName('gwy')
        .setDescription('Create a giveaway')
        .addStringOption(option =>
            option.setName('prize')
                .setDescription('The prize for the giveaway')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('duration')
                .setDescription('Duration of the giveaway (e.g. 10s, 5m, 1h)')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('winners')
                .setDescription('Number of winners')
                .setMinValue(1)
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        try {
            const prize = interaction.options.getString('prize');
            const durationStr = interaction.options.getString('duration');
            const winnersCount = interaction.options.getInteger('winners');

            const msDuration = parseDuration(durationStr);
            if (!msDuration) {
                return interaction.reply({ 
                    content: 'Invalid duration format! Please use formats like `10s`, `5m`, `1h`.', 
                    ephemeral: true 
                });
            }

            // Max setTimeout duration in Node.js is 2147483647 ms (~24.8 days)
            if (msDuration > 2147483647) {
                return interaction.reply({
                    content: 'Duration is too long! Maximum is ~24 days.',
                    ephemeral: true
                });
            }

            const endTime = Date.now() + msDuration;
            const endTimestamp = Math.floor(endTime / 1000);

            const giveawayEmbed = new EmbedBuilder()
                .setTitle('🎉 Giveaway')
                .setDescription(`**Prize:** ${prize}\n**Winners:** ${winnersCount}\n**Ends in:** <t:${endTimestamp}:R>\n\nReact with 🎉 to enter!`)
                .setColor(0x9B59B6) // Premium bright purple
                .setFooter({ text: 'Paimon Giveaway System' })
                .setTimestamp();

            const message = await interaction.reply({ embeds: [giveawayEmbed], fetchReply: true });
            await message.react('🎉');

            // Wait for duration then find winners
            setTimeout(async () => {
                try {
                    // Fetch latest message state to get all reactions
                    const fetchedMessage = await interaction.channel.messages.fetch(message.id);
                    const reaction = fetchedMessage.reactions.cache.get('🎉');
                    
                    if (!reaction) {
                        return interaction.channel.send('No valid participants 😢');
                    }

                    // Fetch all users who reacted
                    const users = await reaction.users.fetch();
                    const validParticipants = users.filter(user => !user.bot);

                    if (validParticipants.size === 0) {
                        return interaction.channel.send('No valid participants 😢');
                    }

                    // Randomly pick winners
                    const participantsArray = Array.from(validParticipants.values());
                    const winners = [];
                    const actualWinnersCount = Math.min(winnersCount, participantsArray.length);

                    for (let i = 0; i < actualWinnersCount; i++) {
                        const randomIndex = Math.floor(Math.random() * participantsArray.length);
                        // Add to winners array and remove from participants to prevent duplicate winners
                        winners.push(participantsArray[randomIndex]);
                        participantsArray.splice(randomIndex, 1);
                    }

                    const winnerPings = winners.map(w => w.toString()).join(', ');
                    await interaction.channel.send(`🎉 Congratulations ${winnerPings}! You won **${prize}**!`);
                    
                    // Update original embed to show it has ended
                    const endedEmbed = EmbedBuilder.from(giveawayEmbed)
                        .setTitle('🎉 Giveaway Ended')
                        .setDescription(`**Prize:** ${prize}\n**Winners:** ${winnerPings}\n**Ended:** <t:${endTimestamp}:R>`)
                        .setColor(0x2F3136); // Dark color representing ended state
                    
                    await fetchedMessage.edit({ embeds: [endedEmbed] });

                } catch (error) {
                    console.error('Error ending giveaway:', error);
                    // Attempt error message in channel if possible
                    interaction.channel.send('There was an error while ending the giveaway!').catch(() => {});
                }
            }, msDuration);

        } catch (error) {
            console.error('Error executing /gwy command:', error);
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({ content: 'There was an error while creating the giveaway!', ephemeral: true });
            } else {
                await interaction.reply({ content: 'There was an error while creating the giveaway!', ephemeral: true });
            }
        }
    },
};
