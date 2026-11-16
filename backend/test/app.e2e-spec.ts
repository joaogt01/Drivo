import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

type AsyncFn = (...args: any[]) => Promise<any>;

describe('API (e2e)', () => {
  let app: INestApplication<App>;

  const prismaService = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    user: {
      findUnique: jest.fn<AsyncFn>(),
      create: jest.fn<AsyncFn>(),
      update: jest.fn(),
    },
    vehicle: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = 'a'.repeat(32);
    process.env.GEMINI_API_KEY = 'test-key';
    process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
    process.env.CORS_ORIGIN = 'http://localhost:3000';
    process.env.JWT_EXPIRES_IN = '1d';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaService)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await app.init();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET / retorna 200 e Hello World!', async () => {
    await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('POST /auth/register rejeita dados inválidos', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'J',
        email: 'email-invalido',
        password: '123',
      })
      .expect(400);
  });

  it('POST /auth/login rejeita dados inválidos', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'invalido',
        password: '',
      })
      .expect(400);
  });

  it('GET /auth/me rejeita acesso sem token', async () => {
    await request(app.getHttpServer())
      .get('/auth/me')
      .expect(401);
  });

  afterAll(async () => {
    await app.close();
  });
});
