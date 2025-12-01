import bcrypt from 'bcryptjs';
import { User, CreateUserDTO, UpdateUserDTO, UserResponse } from '../model/user.model.js';
import { NotFoundError, ConflictError } from '../../../shared/middleware/error-handler.js';

class UserService {
  async create(data: CreateUserDTO): Promise<UserResponse> {
    const existingUser = await User.findOne({ where: { email: data.email } });
    if (existingUser) {
      throw ConflictError('Email already exists');
    }

    const user = await User.create({
      email: data.email,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role || 'user',
    });

    return user.toResponse();
  }

  async findById(id: string): Promise<User | null> {
    return User.findByPk(id);
  }

  async getById(id: string): Promise<UserResponse> {
    const user = await User.findByPk(id);
    if (!user) {
      throw NotFoundError('User not found');
    }
    return user.toResponse();
  }

  async findByEmail(email: string): Promise<User | null> {
    return User.findOne({ where: { email } });
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ users: UserResponse[]; total: number }> {
    const offset = (page - 1) * limit;
    const { count, rows } = await User.findAndCountAll({
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      users: rows.map(user => user.toResponse()),
      total: count,
    };
  }

  async getAll(page: number = 1, limit: number = 10): Promise<{ users: UserResponse[]; total: number; page: number; limit: number }> {
    const result = await this.findAll(page, limit);
    return {
      ...result,
      page,
      limit,
    };
  }

  async update(id: string, data: UpdateUserDTO): Promise<UserResponse> {
    const user = await User.findByPk(id);
    if (!user) {
      throw NotFoundError('User not found');
    }

    await user.update(data);
    return user.toResponse();
  }

  async delete(id: string): Promise<void> {
    const user = await User.findByPk(id);
    if (!user) {
      throw NotFoundError('User not found');
    }
    await user.destroy();
  }

  async changePassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await User.findByPk(id);
    if (!user) {
      throw NotFoundError('User not found');
    }

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      throw ConflictError('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();
  }
}

export const userService = new UserService();

