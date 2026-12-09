import { PrismaMariaDb } from '@prisma/adapter-mariadb';

// Prisma 7 talks to MySQL through the MariaDB driver adapter
export function createPrismaAdapter(databaseUrl: string): PrismaMariaDb {
  const url = new URL(databaseUrl);
  return new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
    // Required for MySQL 8 default auth (caching_sha2_password) without SSL
    allowPublicKeyRetrieval: true,
  });
}
