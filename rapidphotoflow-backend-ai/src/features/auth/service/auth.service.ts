import { FastifyInstance } from 'fastify';
import { User } from '../../users/model/user.model.js';
import { UnauthorizedError, ConflictError } from '../../../shared/middleware/error-handler.js';
import type { RegisterDTO, LoginDTO, AuthResponse } from '../model/auth.model.js';

class AuthService {
  // Register new user
  async register(data: RegisterDTO, fastify: FastifyInstance): Promise<AuthResponse> {
    // Check if email exists
    const existingUser = await User.findOne({ where: { email: data.email } });
    if (existingUser) {
      throw ConflictError('Email already exists');
    }

    // Create user
    const user = await User.create({
      email: data.email,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role || 'user',
    });

    // Generate token using Fastify JWT
    const token = fastify.jwt.sign({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: user.toResponse(),
      token,
    };
  }

  // Login user
  async login(data: LoginDTO, fastify: FastifyInstance): Promise<AuthResponse> {
    const user = await User.findOne({ where: { email: data.email } });

    if (!user) {
      throw UnauthorizedError('Invalid email or password');
    }

    if (!user.isActive) {
      throw UnauthorizedError('Account is deactivated');
    }

    const isPasswordValid = await user.comparePassword(data.password);
    if (!isPasswordValid) {
      throw UnauthorizedError('Invalid email or password');
    }

    // Generate token using Fastify JWT
    const token = fastify.jwt.sign({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: user.toResponse(),
      token,
    };
  }

  // Get user profile
  async getProfile(userId: string) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw UnauthorizedError('User not found');
    }
    return user.toResponse();
  }
}

export const authService = new AuthService();

