const { spawnSync } = require('node:child_process');
const { resolve } = require('node:path');
const root = resolve(__dirname, '../..');
const npm = process.env.npm_execpath;
if (!npm) throw new Error('Run this helper through npm run setup or npm test.');
const steps = process.argv[2] === 'setup'
  ? [['frontend', 'ci'], ['backend', 'ci']]
  : [['backend', 'test'], ['frontend', 'test'], ['frontend', 'run', 'test:workflow']];
for (const [directory, ...args] of steps) {
  const result = spawnSync(process.execPath, [npm, ...args], { cwd: resolve(root, directory), stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
