import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId } from 'mongoose';
import type { Model } from 'mongoose';
import { Candidate } from './entities/candidate.schema.js';
import type { CreateCandidateDto } from './dto/create-candidate.dto.js';

@Injectable()
export class CandidatesService {
  constructor(@InjectModel(Candidate.name) private model: Model<Candidate>) {}

  private checkId(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException(`ID không hợp lệ: ${id}`);
  }

  async findAll(tenantId: string, page = 1, limit = 10) {
    const filter = { tenantId };
    const [items, total] = await Promise.all([
      this.model.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
      this.model.countDocuments(filter),
    ]);
    return { items, total, page, limit };
  }

  async findById(tenantId: string, id: string) {
    this.checkId(id);
    const doc = await this.model.findOne({ tenantId, _id: id });
    if (!doc) throw new NotFoundException(`Không tìm thấy candidate ${id}`);
    return doc;
  }

  async create(tenantId: string, dto: CreateCandidateDto) {
    try {
      return await this.model.create({ ...dto, tenantId });
    } catch (e: any) {
      if (e?.code === 11000) throw new ConflictException('Email đã tồn tại trong tenant');
      throw e;
    }
  }
}