/* global __dirname */
const http = require('node:http');
const { Buffer } = require('node:buffer');
const { readFile, mkdir, rename, writeFile } = require('node:fs/promises');
const { join } = require('node:path');
const { randomUUID } = require('node:crypto');

const port = Number(process.env.PORT || 4100);
const storage = process.env.LAB10_SAVE_DIR || join(__dirname, 'data');
const backup = join(storage, 'savegame.json');
const weaponImage = join(__dirname, 'assets', 'starsteel.jpg');
const weapon = {
  id: 'starsteel-v1',
  name: 'Doomsteel Blade',
  attack: 18,
  imageFile: 'doomsteel.jpg',
};

function reply(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
}

async function parseBody(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length <= 2_000_000) chunks.push(chunk);
  }
  if (length > 2_000_000) {
    return null;
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

function isValidBackup(value) {
  const progress = value?.progress;
  if (progress?.version !== 1 || !progress.hero || !Number.isInteger(progress.chapter)) {
    return false;
  }
  if (progress.weapon === null) {
    return value.imageBase64 === null;
  }

  return (
    progress.weapon?.id === weapon.id &&
    progress.weapon?.imageFile === weapon.imageFile &&
    typeof value.imageBase64 === 'string' &&
    value.imageBase64.startsWith('/9j/') &&
    value.imageBase64.length <= 1_500_000
  );
}

async function saveBackup(data) {
  await mkdir(storage, { recursive: true });
  const draft = join(storage, randomUUID() + '.tmp');
  await writeFile(draft, JSON.stringify(data));
  await rename(draft, backup);
}

async function replaceLegacyImage(data) {
  const savedWeapon = data?.progress?.weapon;
  if (savedWeapon?.id !== weapon.id || savedWeapon.imageFile !== 'starsteel.jpg') {
    return false;
  }

  data.imageBase64 = await readFile(weaponImage, 'base64');
  savedWeapon.imageFile = weapon.imageFile;
  return true;
}

async function migrateExistingBackup() {
  try {
    const data = JSON.parse(await readFile(backup, 'utf8'));
    if (await replaceLegacyImage(data)) {
      await saveBackup(data);
    }
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('Could not update the existing save backup.', error);
    }
  }
}

const server = http.createServer(async (request, response) => {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Cache-Control', 'no-store');

  try {
    if (request.method === 'OPTIONS') {
      response.writeHead(204).end();
      return;
    }
    if (request.method === 'GET' && request.url === '/weapon') {
      const imageBase64 = await readFile(weaponImage, 'base64');
      reply(response, 200, { weapon, imageBase64 });
      return;
    }
    if (request.method === 'GET' && request.url === '/save') {
      const data = await readFile(backup, 'utf8');
      reply(response, 200, JSON.parse(data));
      return;
    }
    if (request.method === 'PUT' && request.url === '/save') {
      const data = await parseBody(request);
      await replaceLegacyImage(data);
      if (!isValidBackup(data)) {
        reply(response, 400, { error: 'Invalid backup payload' });
        return;
      }

      await saveBackup(data);
      reply(response, 200, { saved: true });
      return;
    }
    reply(response, 404, { error: 'Route not found' });
  } catch (error) {
    if (error.code === 'ENOENT' && request.method === 'GET' && request.url === '/save') {
      reply(response, 404, { error: 'No backup saved' });
      return;
    }
    console.error(error);
    reply(response, 500, { error: 'Storage error' });
  }
});

server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use.` : error);
  process.exitCode = 1;
});

async function start() {
  await migrateExistingBackup();
  server.listen(port, '0.0.0.0', () => {
    console.log(`Lab 10 server listening on port ${port}.`);
  });
}

void start();
