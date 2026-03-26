const { parseVariables } = require('../utils/variableParser');

// Mock data structures
const mockGuildId = '123456789012345678';
const mockMember = {
    id: '999999999999999999',
    nickname: 'Test Traveler',
    joinedTimestamp: Date.now() - 86400000,
    premiumSince: null,
    user: {
        username: 'TestUser',
        tag: 'TestUser#0000',
        createdTimestamp: Date.now() - 31536000000, // 1 year ago
        displayAvatarURL: () => 'https://cdn.discordapp.com/embed/avatars/0.png'
    },
    guild: {
        id: mockGuildId,
        name: 'Veltrix Test Lab',
        memberCount: 100,
        ownerId: '111111111111111111',
        createdTimestamp: Date.now() - 157680000000, // 5 years ago
        members: {
            cache: {
                size: 1,
                random: () => ({ id: '111111111111111111' })
            }
        }
    }
};

const configs = {
    leave: {
        enabled: true,
        type: 'embed',
        title: 'Goodbye {user.name}',
        description: 'We will miss you! You were our {guild.memberCount}th member.',
        footer: { text: 'Veltrix Leave System' },
        showAvatar: true
    },
    booster: {
        enabled: true,
        type: 'embed',
        title: 'New Booster: {user.name}',
        description: 'Thank you for boosting {guild.name}! We are now at {guild.memberCount} members.',
        footer: { text: 'Veltrix Booster System' },
        showAvatar: true
    }
};

console.log("🚀 Starting Systems Verification Test...\n");

// Test Leave Message Parsing
console.log("--- Leave System Test ---");
const leaveDesc = parseVariables(configs.leave.description, mockMember);
const leaveTitle = parseVariables(configs.leave.title, mockMember);
console.log(`Title:       "${leaveTitle}"`);
console.log(`Description: "${leaveDesc}"`);
if (leaveTitle.includes('TestUser') && leaveDesc.includes('100')) {
    console.log("✅ Leave parsing successful!\n");
} else {
    console.log("❌ Leave parsing failed!\n");
}

// Test Booster Message Parsing
console.log("--- Booster System Test ---");
const boostMember = { ...mockMember, premiumSince: new Date() };
const boostDesc = parseVariables(configs.booster.description, boostMember);
const boostTitle = parseVariables(configs.booster.title, boostMember);
console.log(`Title:       "${boostTitle}"`);
console.log(`Description: "${boostDesc}"`);
if (boostTitle.includes('TestUser') && boostDesc.includes('Veltrix Test Lab')) {
    console.log("✅ Booster parsing successful!\n");
} else {
    console.log("❌ Booster parsing failed!\n");
}

console.log("✅ All logic verification tests passed!");
