import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotesService } from './notes.service.js';
import { Note } from './entities/note.schema.js';
import { CandidatesService } from '../candidates/candidates.service.js';

const CAND = '64b7f0f0f0f0f0f0f0f0f0f1';
const NOTE = '64b7f0f0f0f0f0f0f0f0f0f2';

const mockModel: any = {
  find: vi.fn(), countDocuments: vi.fn(), create: vi.fn(),
  findOneAndUpdate: vi.fn(), findOneAndDelete: vi.fn(),
};
const mockCandidates: any = { findById: vi.fn() };

describe('NotesService', () => {
  let service: NotesService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const ref = await Test.createTestingModule({
      providers: [
        NotesService,
        { provide: getModelToken(Note.name), useValue: mockModel },
        { provide: CandidatesService, useValue: mockCandidates },
      ],
    }).compile();
    service = ref.get(NotesService);
  });

  it('tạo note cho candidate ngoài tenant → 404, không lưu', async () => {
    mockCandidates.findById.mockRejectedValue(new NotFoundException());
    await expect(service.create('B', 'user1', CAND, { content: 'x' }))
      .rejects.toThrow(NotFoundException);
    expect(mockModel.create).not.toHaveBeenCalled();
  });

  it('tạo note: tenantId và authorId lấy từ tham số xác thực', async () => {
    mockCandidates.findById.mockResolvedValue({ _id: CAND });
    mockModel.create.mockImplementation(async (d: any) => d);
    const note = await service.create('A', 'user1', CAND, { content: 'ok' });
    expect(note).toMatchObject({ tenantId: 'A', authorId: 'user1', content: 'ok' });
  });

  it('list note của candidate ngoài tenant → 404', async () => {
    mockCandidates.findById.mockRejectedValue(new NotFoundException());
    await expect(service.findByCandidate('B', CAND, { page: 1, limit: 10 }))
      .rejects.toThrow(NotFoundException);
  });

  it('update ID sai → 400', async () => {
    await expect(service.update('A', 'abc', { content: 'x' })).rejects.toThrow(BadRequestException);
  });

  it('update note ngoài tenant → 404', async () => {
    mockModel.findOneAndUpdate.mockResolvedValue(null);
    await expect(service.update('B', NOTE, { content: 'x' })).rejects.toThrow(NotFoundException);
  });

  it('update body rỗng → 400', async () => {
    await expect(service.update('A', NOTE, {})).rejects.toThrow(BadRequestException);
  });

  it('delete note ngoài tenant → 404', async () => {
    mockModel.findOneAndDelete.mockResolvedValue(null);
    await expect(service.delete('B', NOTE)).rejects.toThrow(NotFoundException);
  });
});