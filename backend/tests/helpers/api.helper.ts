import request from 'supertest';
import app from '../../src/app';

export function apiRequest() {
  return request(app);
}

export function authGet(path: string, accessToken: string) {
  return request(app).get(path).set('Authorization', `Bearer ${accessToken}`);
}

export function authPost(path: string, accessToken: string, body: Record<string, unknown> = {}) {
  return request(app).post(path).set('Authorization', `Bearer ${accessToken}`).send(body);
}

export function authPatch(path: string, accessToken: string, body: Record<string, unknown> = {}) {
  return request(app).patch(path).set('Authorization', `Bearer ${accessToken}`).send(body);
}

export function authDelete(path: string, accessToken: string) {
  return request(app).delete(path).set('Authorization', `Bearer ${accessToken}`);
}
