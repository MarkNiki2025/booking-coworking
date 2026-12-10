import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

  // Runs against the real MySQL from docker-compose with the seed applied
  // (admin@cowork.local / Admin123!, user@cowork.local / User123!).
describe('Admin-only actions (e2e)', () => {
  let app: INestApplication;
  let userCookies: string[];
  let adminCookies: string[];
  let roomId: string;

  async function login(email: string, password: string): Promise<string[]> {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);
    const cookies = res.headers['set-cookie'];
    return Array.isArray(cookies) ? cookies : [cookies];
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    userCookies = await login('user@cowork.local', 'User123!');
    adminCookies = await login('iryna@example.com', 'support123');
    roomId = (await app.get(PrismaService).room.findFirstOrThrow()).id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects anonymous requests with 401', async () => {
    const res = await request(app.getHttpServer()).get('/rooms').expect(401);
    expect(res.body.code).toBe('UNAUTHORIZED');
  });

  it.each([
    ['create a room', 'post', '/rooms'],
    ['edit a room', 'patch', () => `/rooms/${roomId}`],
    ["list everyone's bookings", 'get', '/bookings'],
  ] as const)('does not let a USER %s', async (_name, method, path) => {
    const url = typeof path === 'function' ? path() : path;
    const res = await request(app.getHttpServer())
      [method](url)
      .set('Cookie', userCookies)
      .send({ nameUk: 'Тест', nameEn: 'Test', type: 'DESK', capacity: 1 })
      .expect(403);
    expect(res.body.code).toBe('FORBIDDEN');
  });

  it('lets an ADMIN through the guard', async () => {
    // An empty body passes the role check and stops at validation,
    // so the test proves access without creating a room
    const res = await request(app.getHttpServer())
      .post('/rooms')
      .set('Cookie', adminCookies)
      .send({})
      .expect(400);
    expect(res.body.code).toBe('VALIDATION_FAILED');
  });
});
