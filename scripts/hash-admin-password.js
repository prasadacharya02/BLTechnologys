const bcrypt = require('bcryptjs');

function readHidden(label) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== 'function') {
      reject(new Error('Run this command in an interactive terminal so the password can be entered without echo.'));
      return;
    }

    let value = '';
    const wasRaw = Boolean(input.isRaw);
    process.stdout.write(label);
    input.setEncoding('utf8');
    input.setRawMode(true);
    input.resume();

    function cleanup() {
      input.removeListener('data', onData);
      input.setRawMode(wasRaw);
      input.pause();
      process.stdout.write('\n');
    }

    function onData(chunk) {
      for (const character of chunk) {
        if (character === '\u0003') {
          cleanup();
          reject(new Error('Password hashing cancelled.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          cleanup();
          resolve(value);
          return;
        }
        if (character === '\u007f' || character === '\b') {
          value = value.slice(0, -1);
          continue;
        }
        if (/^[\x20-\x7e]$/.test(character)) value += character;
      }
    }

    input.on('data', onData);
  });
}

async function main() {
  const password = await readHidden('New admin password (hidden): ');
  const confirmation = await readHidden('Confirm password (hidden): ');
  if (password !== confirmation) throw new Error('Passwords did not match.');
  if (Buffer.byteLength(password, 'utf8') < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('Choose a 12–72 character password.');
  }

  const hash = await bcrypt.hash(password, 12);
  process.stdout.write(`ADMIN_PASSWORD_HASH=${hash}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
