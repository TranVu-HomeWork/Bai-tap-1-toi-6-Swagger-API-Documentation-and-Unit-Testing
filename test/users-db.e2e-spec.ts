import {
  Body,
  Controller,
  INestApplication,
  Post,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import pg from 'pg';
import request from 'supertest';
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from 'vitest';

import { UsersService } from '../src/users/users.service.js';
import type { CreateUserDto } from '../src/users/users.service.js';

const { Pool } = pg;

// Controller riêng cho bài test: nhận HTTP request và gọi UsersService.
@Controller('test-users')
class TestUsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() body: CreateUserDto) {
    return this.usersService.create(body);
  }
}

describe('Users với PostgreSQL thật (e2e)', () => {
  let container: StartedPostgreSqlContainer | undefined;
  let pool: pg.Pool | undefined;
  let app: INestApplication | undefined;

  beforeAll(async () => {
    // 1. Khởi động PostgreSQL trong Docker.
    container = await new PostgreSqlContainer('postgres:16-alpine')
      .withDatabase('test_db')
      .start();

    // 2. Kết nối PostgreSQL trong container.
    pool = new Pool({
      connectionString: container.getConnectionUri(),
    });

    await pool.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL
      )
    `);

    const db = pool;

    // 3. Tạo NestJS app với repository dùng database thật.
    const moduleFixture = await Test.createTestingModule({
      controllers: [TestUsersController],
      providers: [
        UsersService,
        {
          provide: 'USERS_REPOSITORY',
          useValue: {
            create: async (user: CreateUserDto) => {
              const result = await db.query(
                `INSERT INTO users (email, name)
                 VALUES ($1, $2)
                 RETURNING email, name`,
                [user.email, user.name],
              );

              return result.rows[0];
            },
          },
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  }, 120_000);

  afterAll(async () => {
    // Đóng app, kết nối DB và container sau khi test.
    try {
      await app?.close();
    } finally {
      try {
        await pool?.end();
      } finally {
        await container?.stop();
      }
    }
  }, 60_000);

  it('tạo user qua HTTP và lưu vào PostgreSQL', async () => {
    if (!app || !pool) {
      throw new Error('Ứng dụng hoặc database chưa khởi tạo');
    }

    const user = {
      email: 'test@example.com',
      name: 'Nguyen Van A',
    };

    const response = await request(app.getHttpServer())
      .post('/test-users')
      .send(user)
      .expect(201);

    expect(response.body).toMatchObject(user);

    const result = await pool.query(
      'SELECT email, name FROM users WHERE email = $1',
      [user.email],
    );

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toMatchObject(user);
  });

  it('trả về 409 khi email bị trùng', async () => {
    if (!app) {
      throw new Error('Ứng dụng chưa khởi tạo');
    }

    await request(app.getHttpServer())
      .post('/test-users')
      .send({
        email: 'test@example.com',
        name: 'Nguoi dung khac',
      })
      .expect(409);
  });
});