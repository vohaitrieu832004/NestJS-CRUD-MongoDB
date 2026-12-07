import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import request from 'supertest';
import type { Model } from 'mongoose';
import { AppModule } from '../src/app.module.js';
import { Note } from '../src/notes/entities/note.schema.js';
import { Candidate } from '../src/candidates/entities/candidate.schema.js';

describe('Candidate Notes Hub (integration)', () => {
  let app: INestApplication;
  let noteModel: Model<Note>;
  let candModel: Model<Candidate>;
  const tok: Record<string, string> = {};
  const http = () => request(app.getHttpServer());
  const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

  const login = async (u: string, p: string) =>
    (await http().post('/api/auth/login').send({ username: u, password: p })).body.accessToken as string;

  beforeAll(async () => {
    if (!process.env.connection_string?.includes('test')) {
      throw new Error('Test phải dùng database có chữ "test"!');
    }
    const ref = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = ref.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
    noteModel = app.get(getModelToken(Note.name));
    candModel = app.get(getModelToken(Candidate.name));
    tok.r1 = await login('recruiter1', 'Recruiter@123');
    tok.v1 = await login('viewer1', 'Viewer@123');
    tok.r2 = await login('recruiter2', 'Recruiter@123');
  });

  beforeEach(async () => {
    await noteModel.deleteMany({});
    await candModel.deleteMany({});
  });

  afterAll(async () => { await app.close(); });

  const mkCand = async (t: string, email = 'a@x.com') =>
    (await http().post('/api/candidates').set(auth(t)).send({ fullName: 'A', email })).body._id as string;

  it('health công khai', async () => {
    expect((await http().get('/api/health')).status).toBe(200);
  });

  it('login đúng/sai, không lộ passwordHash', async () => {
    const ok = await http().post('/api/auth/login').send({ username: 'viewer1', password: 'Viewer@123' });
    expect(ok.status).toBe(200);
    expect(JSON.stringify(ok.body)).not.toContain('passwordHash');
    expect((await http().post('/api/auth/login').send({ username: 'viewer1', password: 'sai' })).status).toBe(401);
  });

  it('không token → 401; viewer ghi → 403', async () => {
    expect((await http().get('/api/candidates')).status).toBe(401);
    const res = await http().post('/api/candidates').set(auth(tok.v1)).send({ fullName: 'A', email: 'a@x.com' });
    expect(res.status).toBe(403);
    expect(await candModel.countDocuments()).toBe(0);
  });

  it('email trùng: cùng tenant 409, khác tenant 201', async () => {
    await mkCand(tok.r1);
    const same = await http().post('/api/candidates').set(auth(tok.r1)).send({ fullName: 'B', email: 'A@X.com' });
    expect(same.status).toBe(409);
    const other = await http().post('/api/candidates').set(auth(tok.r2)).send({ fullName: 'B', email: 'a@x.com' });
    expect(other.status).toBe(201);
  });

  it('client không được gửi tenantId → 400', async () => {
    const res = await http().post('/api/candidates').set(auth(tok.r1))
      .send({ fullName: 'A', email: 'a@x.com', tenantId: 'B' });
    expect(res.status).toBe(400);
  });

  it('cross-tenant candidate: detail, update, status, notes đều 404', async () => {
    const id = await mkCand(tok.r1);
    expect((await http().get(`/api/candidates/${id}`).set(auth(tok.r2))).status).toBe(404);
    expect((await http().patch(`/api/candidates/${id}`).set(auth(tok.r2)).send({ fullName: 'x' })).status).toBe(404);
    expect((await http().patch(`/api/candidates/${id}/status`).set(auth(tok.r2)).send({ status: 'interviewing' })).status).toBe(404);
    expect((await http().get(`/api/candidates/${id}/notes`).set(auth(tok.r2))).status).toBe(404);
    expect((await http().post(`/api/candidates/${id}/notes`).set(auth(tok.r2)).send({ content: 'x' })).status).toBe(404);
    expect(await noteModel.countDocuments()).toBe(0);
  });

  it('PATCH hồ sơ không sửa được status; chuyển trạng thái hợp lệ/không', async () => {
    const id = await mkCand(tok.r1);
    expect((await http().patch(`/api/candidates/${id}`).set(auth(tok.r1)).send({ status: 'hired' })).status).toBe(400);
    const bad = await http().patch(`/api/candidates/${id}/status`).set(auth(tok.r1)).send({ status: 'hired' });
    expect(bad.status).toBe(400);
    const ok = await http().patch(`/api/candidates/${id}/status`).set(auth(tok.r1)).send({ status: 'interviewing' });
    expect(ok.status).toBe(200);
  });

  it('phân trang: trang vượt dữ liệu trả items rỗng, total đúng', async () => {
    await mkCand(tok.r1, 'a@x.com');
    await mkCand(tok.r1, 'b@x.com');
    const res = await http().get('/api/candidates?page=100').set(auth(tok.r1));
    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
    expect(res.body.total).toBe(2);
    expect((await http().get('/api/candidates?limit=51').set(auth(tok.r1))).status).toBe(400);
  });

  it('notes: tạo/list/sửa/xóa, authorId từ token, viewer chỉ đọc', async () => {
    const id = await mkCand(tok.r1);
    const created = await http().post(`/api/candidates/${id}/notes`).set(auth(tok.r1)).send({ content: '  ghi chú  ' });
    expect(created.status).toBe(201);
    expect(created.body.content).toBe('ghi chú');
    expect(created.body.tenantId).toBe('A');
    expect(created.body.authorId).toBeTruthy();

    const bodyInject = await http().post(`/api/candidates/${id}/notes`).set(auth(tok.r1))
      .send({ content: 'x', authorId: 'hack' });
    expect(bodyInject.status).toBe(400);

    expect((await http().get(`/api/candidates/${id}/notes`).set(auth(tok.v1))).body.total).toBe(1);
    const nid = created.body._id;
    expect((await http().patch(`/api/notes/${nid}`).set(auth(tok.v1)).send({ content: 'y' })).status).toBe(403);
    expect((await http().patch(`/api/notes/${nid}`).set(auth(tok.r2)).send({ content: 'y' })).status).toBe(404);
    expect((await http().patch(`/api/notes/${nid}`).set(auth(tok.r1)).send({ content: 'sửa' })).status).toBe(200);
    expect((await http().delete(`/api/notes/${nid}`).set(auth(tok.v1))).status).toBe(403);
    expect((await http().delete(`/api/notes/${nid}`).set(auth(tok.r2))).status).toBe(404);
    expect((await http().delete(`/api/notes/${nid}`).set(auth(tok.r1))).status).toBe(204);
  });

  it('ID sai → 400, ID không tồn tại → 404', async () => {
    expect((await http().get('/api/candidates/abc').set(auth(tok.r1))).status).toBe(400);
    expect((await http().get('/api/candidates/64b7f0f0f0f0f0f0f0f0f0f0').set(auth(tok.r1))).status).toBe(404);
  });
});