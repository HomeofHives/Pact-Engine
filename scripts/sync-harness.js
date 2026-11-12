const path = require('node:path');
const { syncHarness } = require('../lib/cli/sync');

if (require.main === module) {
  const rootDir = path.resolve(__dirname, '..');
  const res = syncHarness(rootDir);
  console.log('Synced harness mirrors:', res.written.join(', '));
}

module.exports = {
  syncHarness
};
