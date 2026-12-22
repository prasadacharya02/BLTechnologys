const { spawn } = require('node:child_process');

const nextCli = require.resolve('next/dist/bin/next');
const port = process.env.PORT || '3001';
const hostname = '0.0.0.0';

if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
  process.stderr.write('The PORT environment variable must be an integer between 1 and 65535.\n');
  process.exit(1);
}

const child = spawn(
  process.execPath,
  [nextCli, 'start', '--hostname', hostname, '--port', port],
  { stdio: 'inherit', env: process.env }
);

child.on('error', () => {
  process.stderr.write('Could not start the Next.js production server.\n');
  process.exitCode = 1;
});

child.on('exit', (code) => {
  process.exitCode = code ?? 1;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
