import EmbeddedPostgres from 'embedded-postgres';
import { RedisMemoryServer } from 'redis-memory-server';
import { access, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const dataDir = path.join(root, '.local', 'postgres');
const redisBinary = path.join(root, '.local', 'redis-src', 'src', 'redis-server');

await mkdir(path.dirname(dataDir), { recursive: true });

const postgres = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: 'postiz-user',
  password: 'postiz-password',
  port: 5432,
  persistent: true,
});
const redis = new RedisMemoryServer({
  instance: { ip: '127.0.0.1', port: 6379 },
  binary: {
    systemBinary: await access(redisBinary).then(() => redisBinary).catch(() => undefined),
  },
});

try {
  const postgresInitialized = await access(path.join(dataDir, 'PG_VERSION'))
    .then(() => true)
    .catch(() => false);
  if (!postgresInitialized) await postgres.initialise();
  await postgres.start();
  try {
    await postgres.createDatabase('postiz-db-local');
  } catch (error) {
    if (!String(error).toLowerCase().includes('already exists')) throw error;
  }
  console.log('Local PostgreSQL ready at postgresql://postiz-user:postiz-password@127.0.0.1:5432/postiz-db-local');
  console.log(`Local Redis ready at redis://127.0.0.1:${await redis.getPort()}`);
  console.log('Press Ctrl+C to stop local services.');

  const shutdown = async () => {
    await Promise.allSettled([postgres.stop(), redis.stop()]);
    process.exit(0);
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  await new Promise(() => {});
} catch (error) {
  await Promise.allSettled([postgres.stop(), redis.stop()]);
  console.error(error);
  process.exit(1);
}
