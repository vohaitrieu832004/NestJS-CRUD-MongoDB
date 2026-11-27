import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId } from 'mongoose';
import type { Model } from 'mongoose';
import { Note } from './entities/note.schema.js';
import type { CreateNoteDto } from './dto/create-note.dto.js';
import type { UpdateNoteDto } from './dto/update-note.dto.js';
import type { QueryNoteDto } from './dto/query-note.dto.js';

@Injectable()
export class NotesService {
  constructor(@InjectModel(Note.name) private noteModel: Model<Note>) {}

  private checkId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`ID không hợp lệ: ${id}`);
    }
  }

  // MỘT cách scope dùng chung cho list/detail/update/delete
  private scope(tenantId: string, extra: Record<string, unknown> = {}) {
    return { tenantId, ...extra };
  }

  async findAll(tenantId: string, query: QueryNoteDto) {
    const { page, limit, candidateId } = query;
    const filter = this.scope(tenantId, candidateId !== undefined ? { candidateId } : {});

    const [items, total] = await Promise.all([
      this.noteModel.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
      this.noteModel.countDocuments(filter),
    ]);
    return { items, total, page, limit };
  }

  async findById(tenantId: string, id: string) {
    this.checkId(id);
    const note = await this.noteModel.findOne(this.scope(tenantId, { _id: id }));
    if (!note) throw new NotFoundException(`Không tìm thấy note với id ${id}`);
    return note;
  }

  create(tenantId: string, data: CreateNoteDto) {
    // tenantId lấy từ token, ghi đè mọi thứ khác
    return this.noteModel.create({ ...data, tenantId });
  }

  async update(tenantId: string, id: string, data: UpdateNoteDto) {
    this.checkId(id);

    const changes: Partial<CreateNoteDto> = {};
    if (data.candidateId !== undefined) changes.candidateId = data.candidateId;
    if (data.content !== undefined) changes.content = data.content;
    if (Object.keys(changes).length === 0) {
      throw new BadRequestException('Cần gửi ít nhất candidateId hoặc content');
    }

    const note = await this.noteModel.findOneAndUpdate(
      this.scope(tenantId, { _id: id }),
      changes,
      { new: true, runValidators: true },
    );
    if (!note) throw new NotFoundException(`Không tìm thấy note với id ${id}`);
    return note;
  }

  async delete(tenantId: string, id: string): Promise<void> {
    this.checkId(id);
    const note = await this.noteModel.findOneAndDelete(this.scope(tenantId, { _id: id }));
    if (!note) throw new NotFoundException(`Không tìm thấy note với id ${id}`);
  }
}