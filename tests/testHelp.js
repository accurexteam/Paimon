/**
 * Test script to verify that all commands have the required help metadata.
 * This runs in Node.js and simulates the command loading process.
 */
const fs = require('fs');
const path = require('path');

const commandsPath = path.join(__dirname, '../commands');
const categories = fs.readdirSync(commandsPath);

let totalCommands = 0;
let passedCommands = 0;
const failures = [];

console.log('🔍 Starting Command Metadata Verification...\n');

categories.forEach(category => {
    const categoryPath = path.join(commandsPath, category);
    if (!fs.statSync(categoryPath).isDirectory()) return;

    const files = fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'));
    
    files.forEach(file => {
        totalCommands++;
        const filePath = path.join(categoryPath, file);
        
        try {
            const command = require(filePath);
            const name = command.data?.name || file;
            
            const hasCategory = !!command.category;
            const hasUsage = !!command.usage;
            const hasExamples = Array.isArray(command.examples) && command.examples.length > 0;

            if (hasCategory && hasUsage && hasExamples) {
                passedCommands++;
                console.log(`✅ [${category}] ${name}: All metadata present.`);
            } else {
                let missing = [];
                if (!hasCategory) missing.push('category');
                if (!hasUsage) missing.push('usage');
                if (!hasExamples) missing.push('examples');
                
                failures.push(`${name} (${file}): Missing ${missing.join(', ')}`);
                console.log(`❌ [${category}] ${name}: Missing ${missing.join(', ')}`);
            }
        } catch (error) {
            failures.push(`${file}: Failed to load - ${error.message}`);
            console.log(`❌ [${category}] ${file}: Fatal load error: ${error.message}`);
        }
    });
});

console.log(`\n📊 Verification Result: ${passedCommands}/${totalCommands} passed.`);

if (failures.length > 0) {
    console.log('\n🚨 Failures Found:');
    failures.forEach(f => console.log(` - ${f}`));
    process.exit(1);
} else {
    console.log('\n✨ All commands are healthy and ready for the help system!');
    process.exit(0);
}
