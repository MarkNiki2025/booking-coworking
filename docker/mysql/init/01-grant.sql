-- Prisma `migrate dev` creates a temporary shadow database,
-- so the app user needs rights beyond its own schema.
GRANT ALL PRIVILEGES ON *.* TO 'coworking'@'%';
FLUSH PRIVILEGES;
