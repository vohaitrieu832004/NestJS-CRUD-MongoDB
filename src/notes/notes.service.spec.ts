import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotesService } from './notes.service.js';
import { Note } from './entities/note.schema.js';

const VALID_ID = '64b7f0f0f0f0f0f0f0f0f0f0';

// Model giả, không đụng MongoDB
const mockModel: any = {
  findById: vi.fn(),
  findByIdAndUpdate: vi.fn(),
  findByIdAndDelete: vi.fn(),
  findOne: vi.fn(),            
  findOneAndDelete: vi.fn(), 
};

describe('NotesService', () => {
  let service: NotesService;

  beforeEach(async () => {
    vi.resetAllMocks(); // mỗi test bắt đầu sạch

    const moduleRef = await Test.createTestingModule({
      providers: [
        NotesService,
        { provide: getModelToken(Note.name), useValue: mockModel },
      ],
    }).compile();

    service = moduleRef.get(NotesService);
  });

  it('REGRESSION: tenant B không đọc được note của A bằng ID', async () => {
  const noteOfA = { _id: VALID_ID, tenantId: 'A' };
  mockModel.findOne = vi.fn().mockImplementation(async (filter: any) =>
    filter.tenantId === 'A' ? noteOfA : null,
  );
  mockModel.findById.mockResolvedValue(noteOfA);

  await expect(service.findById('B', VALID_ID)).rejects.toThrow(NotFoundException);
});

  it('ID sai định dạng → 400', async () => {
    await expect(service.findById('A', 'abc')).rejects.toThrow(BadRequestException);
  });

  it('không có dữ liệu → 404', async () => {
    mockModel.findOne.mockResolvedValue(null);
    await expect(service.findById('A', VALID_ID)).rejects.toThrow(NotFoundException);
  });

  it('PATCH rỗng → 400', async () => {
    await expect(service.update('A', VALID_ID, {})).rejects.toThrow(BadRequestException);
  });

  it('xóa note không tồn tại → 404', async () => {
    mockModel.findOneAndDelete.mockResolvedValue(null);
    await expect(service.delete('A', VALID_ID)).rejects.toThrow(NotFoundException);
  });
});