import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CandidatesService } from './candidates.service.js';
import { CreateCandidateDto } from './dto/create-candidate.dto.js';
import { UpdateCandidateDto } from './dto/update-candidate.dto.js';
import { ChangeStatusDto } from './dto/change-status.dto.js';
import { QueryCandidateDto } from './dto/query-candidate.dto.js';
import type { CandidateStatus } from './entities/candidate.schema.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { TenantId } from '../auth/tenant-id.decorator.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('candidates')
@ApiBearerAuth()
@Controller('candidates')
@UseGuards(AuthGuard, RolesGuard)
@Roles('recruiter', 'viewer')
export class CandidatesController {
  constructor(private service: CandidatesService) {}

  @Get()
  findAll(@TenantId() tenantId: string, @Query() q: QueryCandidateDto) {
    return this.service.findAll(tenantId, q);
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

  @Patch(':id')
  @Roles('recruiter')
  update(@TenantId() t: string, @Param('id') id: string, @Body() dto: UpdateCandidateDto) {
    return this.service.update(t, id, dto);
  }

  @Patch(':id/status')
  @Roles('recruiter')
  changeStatus(@TenantId() t: string, @Param('id') id: string, @Body() dto: ChangeStatusDto) {
    return this.service.changeStatus(t, id, dto.status as CandidateStatus);
  }
}