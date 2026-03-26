const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
	category: '⚙️ Setup',
	usage: '/leak title:Banner description:Details type:Banner credibility:Confirmed',
	examples: ['/leak title:Banner description:Details type:Banner credibility:Confirmed'],
	data: new SlashCommandBuilder()
		.setName('leak')
		.setDescription('Post a Genshin leak with details')
		.addStringOption(option =>
			option.setName('title')
				.setDescription('Title of the leak')
				.setRequired(true))
		.addStringOption(option =>
			option.setName('description')
				.setDescription('Description of the leak')
				.setRequired(true))
		.addStringOption(option =>
			option.setName('type')
				.setDescription('Type of the leak')
				.setRequired(true)
				.addChoices(
					{ name: 'Banner', value: 'banner' },
					{ name: 'Update', value: 'update' },
					{ name: 'Event', value: 'event' }
				))
		.addStringOption(option =>
			option.setName('credibility')
				.setDescription('Credibility of the leak')
				.setRequired(true)
				.addChoices(
					{ name: 'Confirmed', value: 'confirmed' },
					{ name: 'Questionable', value: 'questionable' }
				))
		.addAttachmentOption(option =>
			option.setName('image')
				.setDescription('Optional image attachment')
				.setRequired(false))
		.setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
	async execute(interaction) {
		try {
			const title = interaction.options.getString('title');
			const description = interaction.options.getString('description');
			const type = interaction.options.getString('type');
			const credibility = interaction.options.getString('credibility');
			const image = interaction.options.getAttachment('image');

			const typeDisplay = type === 'banner' ? 'Banner' : type === 'update' ? 'Update' : 'Event';
			
			let credibilityDisplay = '';
			if (credibility === 'confirmed') {
				credibilityDisplay = '✅ Confirmed';
			} else if (credibility === 'questionable') {
				credibilityDisplay = '⚠️ Questionable';
			} else {
				credibilityDisplay = credibility;
			}

			const leakEmbed = new EmbedBuilder()
				.setColor(0x800080) // Purple color for leaks
				.setTitle(`🔍 Leak: ${title}`)
				.setDescription(description)
				.addFields(
					{ name: 'Type', value: typeDisplay, inline: true },
					{ name: 'Credibility', value: credibilityDisplay, inline: true }
				)
				.setFooter({ text: 'Paimon • Leak System' })
				.setTimestamp();

			if (image) {
				leakEmbed.setImage(image.url);
			}

			await interaction.reply({ embeds: [leakEmbed] });
		} catch (error) {
			console.error('Error executing /leak command:', error);
			// Only reply/followUp if the interaction hasn't been handled yet
			if (interaction.replied || interaction.deferred) {
				await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
			} else {
				await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
			}
		}
	},
};
