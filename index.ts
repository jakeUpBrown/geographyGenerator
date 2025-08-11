import { generateCountyMap, generateCountyNeighborList } from "./src/scripts/CountyInfoGenerator";

const args = process.argv.slice(2);
const command = args[0];

const commands = {
  'county-map': generateCountyMap,
  'county-neighbors': generateCountyNeighborList,
  'all': () => {
    console.log('Generating all data files...');
    generateCountyMap();
    generateCountyNeighborList();
  }
};

function showHelp() {
  console.log('Usage: npm run start <command>');
  console.log('');
  console.log('Available commands:');
  console.log('  county-map       Generate county map data');
  console.log('  county-neighbors Generate county neighbors data');
  console.log('  all              Generate all data files');
  console.log('  help             Show this help message');
}

if (!command || command === 'help') {
  showHelp();
} else if (command in commands) {
  console.log(`Running: ${command}`);
  commands[command as keyof typeof commands]();
} else {
  console.error(`Unknown command: ${command}`);
  console.log('');
  showHelp();
  process.exit(1);
}
