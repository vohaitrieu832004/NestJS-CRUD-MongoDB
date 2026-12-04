import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId } from 'mongoose';
import type { Model } from 'mongoose';
import { Candidate, type CandidateStatus } from './entities/candidate.schema.js';
import type { CreateCandidateDto } from './dto/create-candidate.dto.js';
import type { UpdateCandidateDto } from './dto/update-candidate.dto.js';
import type { QueryCandidateDto } from './dto/query-candidate.dto.js';

// Quy tắc chuyển trạng thái (em tự chốt)
const TRANSITIONS: Record<CandidateStatus, CandidateStatus[]> = {
  new: ['interviewing', 'rejected'],
  interviewing: ['hired', 'rejected'],
  hired: [],
  rejected: [],
};

@Injectable()
export class CandidatesService {
  constructor(@InjectModel(Candidate.name) private model: Model<Candidate>) {}

  private checkId(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException(`ID không hợp lệ: ${id}`);
  }

  // Unique index báo E11000 → đổi thành 409
  private mapDuplicate(e: any): never {
    if (e?.code === 11000) throw new ConflictException('Email đã tồn tại trong tenant');
    throw e;
  }

  async findAll(tenantId: string, q: QueryCandidateDto) {
    const filter: { tenantId: string; status?: CandidateStatus } = { tenantId };
    if (q.status) filter.status = q.status as CandidateStatus;
    const [items, total] = await Promise.all([
      this.model.find(filter).sort({ createdAt: -1, _id: -1 })
        .skip((q.page - 1) * q.limit).limit(q.limit),
      this.model.countDocuments(filter),
    ]);
    return { items, total, page: q.page, limit: q.limit };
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
    } catch (e) {
      this.mapDuplicate(e);
    }
  }

  async update(tenantId: string, id: string, dto: UpdateCandidateDto) {
    this.checkId(id);
    const changes: Record<string, unknown> = {};
    if (dto.fullName !== undefined) changes.fullName = dto.fullName;
    if (dto.email !== undefined) changes.email = dto.email;
    if (Object.keys(changes).length === 0) {
      throw new BadRequestException('Cần gửi ít nhất fullName hoặc email');
    }
    try {
      const doc = await this.model.findOneAndUpdate({ tenantId, _id: id }, changes,
        { new: true, runValidators: true });
      if (!doc) throw new NotFoundException(`Không tìm thấy candidate ${id}`);
      return doc;
    } catch (e) {
      this.mapDuplicate(e);
    }
  }

  async changeStatus(tenantId: string, id: string, to: CandidateStatus) {
    const current = await this.findById(tenantId, id);
    if (!TRANSITIONS[current.status]?.includes(to)) {
      throw new BadRequestException(`Không thể chuyển từ ${current.status} sang ${to}`);
    }
    // Kèm status cũ vào điều kiện: nếu bị đổi giữa chừng thì không khớp → 409
    const doc = await this.model.findOneAndUpdate(
      { tenantId, _id: id, status: current.status }, { status: to }, { new: true });
    if (!doc) throw new ConflictException('Trạng thái vừa bị thay đổi, hãy tải lại');
    return doc;
  }
}