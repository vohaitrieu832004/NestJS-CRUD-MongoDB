import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { CandidatesService } from './candidates.service.js';
import { Candidate } from './entities/candidate.schema.js';

const ID = '64b7f0f0f0f0f0f0f0f0f0f0';

const mockModel: any = {
  find: vi.fn(), countDocuments: vi.fn(), findOne: vi.fn(),
  create: vi.fn(), findOneAndUpdate: vi.fn(),
};

describe('CandidatesService', () => {
  let service: CandidatesService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const ref = await Test.createTestingModule({
      providers: [CandidatesService, { provide: getModelToken(Candidate.name), useValue: mockModel }],
    }).compile();
    service = ref.get(CandidatesService);
  });

  it('ID sai → 400', async () => {
    await expect(service.findById('A', 'abc')).rejects.toThrow(BadRequestException);
  });

  it('không có / khác tenant → 404', async () => {
    mockModel.findOne.mockResolvedValue(null);
    await expect(service.findById('B', ID)).rejects.toThrow(NotFoundException);
  });

  it('tạo trùng email (lỗi 11000) → 409', async () => {
    mockModel.create.mockRejectedValue({ code: 11000 });
    await expect(service.create('A', { fullName: 'A', email: 'a@x.com' }))
      .rejects.toThrow(ConflictException);
  });

  it('update body rỗng → 400', async () => {
    await expect(service.update('A', ID, {})).rejects.toThrow(BadRequestException);
  });

  it('update trùng email → 409', async () => {
    mockModel.findOneAndUpdate.mockRejectedValue({ code: 11000 });
    await expect(service.update('A', ID, { email: 'b@x.com' })).rejects.toThrow(ConflictException);
  });

  describe('chuyển trạng thái', () => {
    const cases: [string, string, boolean][] = [
      ['new', 'interviewing', true],
      ['interviewing', 'hired', true],
      ['new', 'rejected', true],
      ['interviewing', 'rejected', true],
      ['new', 'hired', false],
      ['hired', 'interviewing', false],
      ['rejected', 'new', false],
      ['new', 'new', false],
    ];

    it.each(cases)('%s → %s: hợp lệ = %s', async (from, to, ok) => {
      mockModel.findOne.mockResolvedValue({ _id: ID, status: from });
      mockModel.findOneAndUpdate.mockResolvedValue({ _id: ID, status: to });
      if (ok) {
        await expect(service.changeStatus('A', ID, to as any)).resolves.toMatchObject({ status: to });
      } else {
        await expect(service.changeStatus('A', ID, to as any)).rejects.toThrow(BadRequestException);
      }
    });

    it('status bị đổi giữa lúc kiểm tra và ghi → 409', async () => {
      mockModel.findOne.mockResolvedValue({ _id: ID, status: 'new' });
      mockModel.findOneAndUpdate.mockResolvedValue(null);
      await expect(service.changeStatus('A', ID, 'interviewing')).rejects.toThrow(ConflictException);
    });
  });
});