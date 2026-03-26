const { SlashCommandBuilder } = require('discord.js');

module.exports = {
	category: '🛠 Utility',
	usage: '/ping',
	examples: ['/ping'],
	data: new SlashCommandBuilder()
		.setName('ping')
		.setDescription('Replies with Pong! (Admin command to check bot latency)'),
	async execute(interaction) {
		const sent = await interaction.reply({ content: 'Paimon is thinking... 💭', fetchReply: true });
        const latency = sent.createdTimestamp - interaction.createdTimestamp;
        
		await interaction.editReply(`Pong! 🏓\nLatency is ${latency}ms.\nAPI Latency is ${Math.round(interaction.client.ws.ping)}ms.`);
	},
};
