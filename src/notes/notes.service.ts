import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId } from 'mongoose';
import type { Model } from 'mongoose';
import { Note } from './entities/note.schema.js';
import { CandidatesService } from '../candidates/candidates.service.js';
import type { CreateNoteDto } from './dto/create-note.dto.js';
import type { UpdateNoteDto } from './dto/update-note.dto.js';

@Injectable()
export class NotesService {
  constructor(
    @InjectModel(Note.name) private noteModel: Model<Note>,
    private candidates: CandidatesService,
  ) {}

  private checkId(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException(`ID không hợp lệ: ${id}`);
  }

  async findByCandidate(tenantId: string, candidateId: string, q: { page: number; limit: number }) {
    await this.candidates.findById(tenantId, candidateId); // 404 nếu ngoài tenant
    const filter = { tenantId, candidateId };
    const [items, total] = await Promise.all([
      this.noteModel.find(filter).sort({ createdAt: -1, _id: -1 })
        .skip((q.page - 1) * q.limit).limit(q.limit),
      this.noteModel.countDocuments(filter),
    ]);
    return { items, total, page: q.page, limit: q.limit };
  }

  async create(tenantId: string, authorId: string, candidateId: string, dto: CreateNoteDto) {
    await this.candidates.findById(tenantId, candidateId);
    return this.noteModel.create({ content: dto.content, candidateId, tenantId, authorId });
  }

  async update(tenantId: string, id: string, dto: UpdateNoteDto) {
    this.checkId(id);
    if (dto.content === undefined) throw new BadRequestException('Cần gửi content');
    const note = await this.noteModel.findOneAndUpdate(
      { tenantId, _id: id }, { content: dto.content }, { new: true, runValidators: true });
    if (!note) throw new NotFoundException(`Không tìm thấy note ${id}`);
    return note;
  }

  async delete(tenantId: string, id: string): Promise<void> {
    this.checkId(id);
    const note = await this.noteModel.findOneAndDelete({ tenantId, _id: id });
    if (!note) throw new NotFoundException(`Không tìm thấy note ${id}`);
  }
}