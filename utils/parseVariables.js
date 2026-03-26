/**
 * Parses variables in a string and replaces them with member-specific data.
 * @param {string} text The text to parse.
 * @param {import('discord.js').GuildMember} member The member to get data from.
 * @returns {string} The parsed text.
 */
function parseVariables(text, member) {
    if (!text) return '';
    
    return text
        .replace(/{userid}/g, member.id)
        .replace(/{username}/g, member.user.username)
        .replace(/{usertag}/g, member.user.tag)
        .replace(/{usermention}/g, `<@${member.id}>`)
        .replace(/{useravatar}/g, member.user.displayAvatarURL({ dynamic: true }))
        .replace(/{usernickname}/g, member.nickname || member.user.username)
        .replace(/{usercreated}/g, member.user.createdAt.toDateString())
        .replace(/{userjoindate}/g, member.joinedAt.toDateString())
        .replace(/{guildid}/g, member.guild.id)
        .replace(/{guildname}/g, member.guild.name);
}

module.exports = { parseVariables };
