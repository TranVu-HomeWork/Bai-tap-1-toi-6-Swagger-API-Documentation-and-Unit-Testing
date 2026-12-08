import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { AppModule } from '../src/app.module.js';

describe('Users authentication (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    if (app) {
    await app.close();
    }
  });

  it('đăng nhập và gọi profile với access token', async () => {
    // Bước 1: đăng nhập để lấy access token.
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'user@example.com',
        password: 'mypassword',
      })
      .expect(201);

    const token: string = loginResponse.body.access_token;
    expect(token).toBeTruthy();

    // Bước 2: gắn token vào header để gọi API được bảo vệ.
    const profileResponse = await request(app.getHttpServer())
      .get('/users/profile')
      .set('Authorization', 'Bearer ' + token)
      .expect(200);

    expect(profileResponse.body).toMatchObject({
      sub: 1,
      email: 'user@example.com',
    });
  });

  it('từ chối truy cập profile khi không có token', async () => {
    await request(app.getHttpServer())
      .get('/users/profile')
      .expect(401);
  });
});