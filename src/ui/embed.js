const { EmbedBuilder } = require('discord.js');

const createEmbed = ({ title, description, color, imagePath, thumbnailPath, fields }) => {
    const embed = new EmbedBuilder()
        .setTitle(title)
        .setColor(color || 0x6C63FF) // Veltrix Purple or context specific
        .setTimestamp();

    if (description) embed.setDescription(description);
    if (fields && fields.length > 0) embed.addFields(fields);
    
    // Attachments will be handled in the command itself if we use local files.
    // Instead of paths in the embed directly, Discord requires placing attachment URLs: 'attachment://filename.png'
    if (imagePath) embed.setImage(`attachment://${imagePath}`);
    if (thumbnailPath) embed.setThumbnail(`attachment://${thumbnailPath}`);

    return embed;
};

const formatMaterials = (materials) => {
    if (!materials || materials.length === 0) return "None";
    // We can add logic to add emojis here based on the material name if mapped
    return materials.map(m => `**${m.name}** ×${m.count}`).join('\n');
};

module.exports = {
    createEmbed,
    formatMaterials
};
