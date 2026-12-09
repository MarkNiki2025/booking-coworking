import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient, Role, RoomType } from '../src/generated/prisma/client.js';

const url = new URL(process.env.DATABASE_URL!);
const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.slice(1),
  // Required for MySQL 8 default auth (caching_sha2_password) without SSL
  allowPublicKeyRetrieval: true,
});
const prisma = new PrismaClient({ adapter });

const EQUIPMENT = ['projector', 'whiteboard', 'tv', 'video_call'] as const;

const ROOMS = [
  { nameUk: 'Alpha', nameEn: 'Alpha', type: RoomType.MEETING_ROOM, capacity: 6, equipment: ['projector', 'whiteboard'] },
  { nameUk: 'Beta', nameEn: 'Beta', type: RoomType.MEETING_ROOM, capacity: 10, equipment: ['tv', 'video_call'] },
  { nameUk: 'Gamma', nameEn: 'Gamma', type: RoomType.MEETING_ROOM, capacity: 4, equipment: ['whiteboard'] },
  { nameUk: 'Стіл 1', nameEn: 'Desk 1', type: RoomType.DESK, capacity: 1, equipment: [] },
  { nameUk: 'Стіл 2', nameEn: 'Desk 2', type: RoomType.DESK, capacity: 1, equipment: [] },
];

async function main() {
  // Equipment dictionary (idempotent)
  for (const key of EQUIPMENT) {
    await prisma.equipment.upsert({ where: { key }, update: {}, create: { key } });
  }

  // Test accounts (idempotent by email)
  const users = [
    { email: 'admin@cowork.local', name: 'Admin', password: 'Admin123!', role: Role.ADMIN },
    { email: 'user@cowork.local', name: 'Олена', password: 'User123!', role: Role.USER },
  ];
  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        name: u.name,
        role: u.role,
        passwordHash: await bcrypt.hash(u.password, 10),
      },
    });
  }

  // Rooms are created only once, so re-running the seed does not duplicate them
  if ((await prisma.room.count()) === 0) {
    for (const { equipment, ...room } of ROOMS) {
      await prisma.room.create({
        data: { ...room, equipment: { connect: equipment.map((key) => ({ key })) } },
      });
    }
  }

  console.log('Seed done');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
