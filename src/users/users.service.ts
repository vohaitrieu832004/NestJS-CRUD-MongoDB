import { Injectable, type OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, type Role } from './entities/user.schema.js';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async onModuleInit() {
    const seeds: { username: string; password: string; role: Role; tenantId: string }[] = [
    { username: 'recruiter1', password: 'Recruiter@123', role: 'recruiter', tenantId: 'A' },
    { username: 'viewer1', password: 'Viewer@123', role: 'viewer', tenantId: 'A' },
    { username: 'recruiter2', password: 'Recruiter@123', role: 'recruiter', tenantId: 'B' },
    { username: 'viewer2', password: 'Viewer@123', role: 'viewer', tenantId: 'B' },
  ];

    for (const seed of seeds) {
      const exists = await this.userModel.findOne({ username: seed.username });
      if (!exists) {
        await this.userModel.create({
          username: seed.username,
          passwordHash: await bcrypt.hash(seed.password, 10), // chỉ lưu bản băm
          role: seed.role,
          tenantId: seed.tenantId,
        });
      }
    }
  }

  // Phải gọi +passwordHash vì schema đã ẩn trường này
  findByUsername(username: string) {
    return this.userModel.findOne({ username }).select('+passwordHash');
  }
}