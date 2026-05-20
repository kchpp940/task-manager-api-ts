import request from 'supertest';
import { buildApp } from '../app/index.js';
import { cleanDatabase } from './helpers.js';

const app = buildApp();

describe('Auth API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        name: 'newuser',
        email: 'newuser@example.com',
        password: 'Password123!',
      };

      const response = await request(app).post('/api/auth/register').send(userData).expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('email', userData.email);
      expect(response.body).toHaveProperty('name', userData.name);
      expect(response.body).toHaveProperty('role', 'user');
      expect(response.body).toHaveProperty('createdAt');

      console.log('✅ User registered successfully');
    }, 10000);
  });
});
