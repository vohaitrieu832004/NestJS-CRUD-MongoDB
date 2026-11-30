import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CandidatesService } from './candidates.service.js';
import { CreateCandidateDto } from './dto/create-candidate.dto.js';
import { QueryNoteDto } from '../notes/dto/query-note.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { TenantId } from '../auth/tenant-id.decorator.js';

@Controller('candidates')
@UseGuards(AuthGuard, RolesGuard)
@Roles('recruiter', 'viewer')
export class CandidatesController {
  constructor(private service: CandidatesService) {}

  @Get()
  findAll(@TenantId() tenantId: string, @Query() q: QueryNoteDto) {
    return this.service.findAll(tenantId, q.page, q.limit);
  }

  @Get(':id')
  findById(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.service.findById(tenantId, id);
  }

  @Post()
  @Roles('recruiter')
  create(@TenantId() tenantId: string, @Body() dto: CreateCandidateDto) {
    return this.service.create(tenantId, dto);
  }
}