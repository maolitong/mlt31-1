
import jwt from 'jsonwebtoken';
import { AdminUserRepository } from '../repositories/AdminUserRepository.js';
import { config } from '../config.js';

export const AuthService = {
  login(username: string, password: string): { token: string; username: string } | null {
    const user = AdminUserRepository.verifyCredentials(username, password);
    if (!user) return null;
    const token = jwt.sign({ id: user.id, username: user.username }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    });
    return { token, username: user.username };
  },
};
