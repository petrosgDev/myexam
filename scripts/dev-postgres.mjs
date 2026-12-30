import EmbeddedPostgres from 'embedded-postgres';
import path from 'node:path';
import fs from 'node:fs';
import net from 'node:net';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const port = Number(process.env.LOCAL_PG_PORT || 5432);
const user = process.env.LOCAL_PG_USER || 'examforge';
const password = process.env.LOCAL_PG_PASSWORD || 'examforge_dev_password';
const database = process.env.LOCAL_PG_DB || 'examforge';
const dataDir = path.resolve(process.cwd(), '.pgdata');

function isPortOpen(targetPort) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: '127.0.0.1', port: targetPort });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => {
      resolve(false);
    });
  });
}

async function main() {
  if (await isPortOpen(port)) {
    console.log(`[db:start] PostgreSQL appears to already be listening on 127.0.0.1:${port}.`);
    process.exit(0);
  }

  const needsInit = !fs.existsSync(path.join(dataDir, 'PG_VERSION'));
  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user,
    password,
    port,
    persistent: true,
    onLog: (msg) => {
      if (String(msg).includes('ready to accept')) {
        console.log(`[db:start] ${String(msg).trim()}`);
      }
    },
    onError: (msg) => {
      const text = String(msg).trim();
      if (text) console.error(`[db:start] ${text}`);
    },
  });

  if (needsInit) {
    console.log(`[db:start] Initializing embedded PostgreSQL cluster in ${dataDir}...`);
    await pg.initialise();
  }

  await pg.start();

  if (needsInit) {
    try {
      await pg.createDatabase(database);
      console.log(`[db:start] Created database "${database}".`);
    } catch (err) {
      if (!String(err?.message || '').includes('already exists')) {
        throw err;
      }
    }
  } else {
    try {
      await pg.createDatabase(database);
    } catch {
      // Database already exists
    }
  }

  console.log(`[db:start] PostgreSQL ready at postgresql://${user}:****@127.0.0.1:${port}/${database}?schema=public`);
  console.log('[db:start] Keep this process running, or press Ctrl+C to stop cleanly.');

  const shutdown = async () => {
    console.log('\n[db:start] Stopping PostgreSQL...');
    try {
      await pg.stop();
    } catch (err) {
      console.error(err);
    }
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[db:start] Failed to start embedded PostgreSQL:', err);
  process.exit(1);
});
