const path = require('node:path');
const { checkKit } = require('../lib/cli/check');

if (require.main === module) {
  const report = checkKit(path.resolve(__dirname, '..'));
  if (report.errors.length > 0) {
    console.error('Kit integrity check failed:\n- ' + report.errors.join('\n- '));
    process.exit(1);
  }
  console.log(`Kit integrity check passed (${report.checkedFiles} files verified).`);
}

module.exports = {
  checkKit
};
