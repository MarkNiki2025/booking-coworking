import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, Role, RoomType } from '../src/generated/prisma/client.js';
import { createPrismaAdapter } from '../src/prisma/prisma-adapter.js';

const prisma = new PrismaClient({
  adapter: createPrismaAdapter(process.env.DATABASE_URL!),
});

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

  // Test accounts: re-running the seed resets their name, role and password,
  // so the credentials below always work
  const users = [
    { email: 'iryna@example.com', name: 'Admin', password: 'support123', role: Role.ADMIN },
    { email: 'user@cowork.local', name: 'Олена', password: 'User123!', role: Role.USER },
  ];
  for (const u of users) {
    const data = { name: u.name, role: u.role, passwordHash: await bcrypt.hash(u.password, 10) };
    await prisma.user.upsert({
      where: { email: u.email },
      update: data,
      create: { email: u.email, ...data },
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
