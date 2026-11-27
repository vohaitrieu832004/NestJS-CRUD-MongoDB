import {
  Controller, Get, Param, Post, Body, Patch, Delete,
  HttpCode, HttpStatus, Query, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NotesService } from './notes.service.js';
import { CreateNoteDto } from './dto/create-note.dto.js';
import { UpdateNoteDto } from './dto/update-note.dto.js';
import { QueryNoteDto } from './dto/query-note.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { TenantId } from '../auth/tenant-id.decorator.js';
import { LifecycleLogInterceptor } from '../common/lifecycle-log.interceptor.js';

@ApiTags('notes')
@ApiBearerAuth()
@UseInterceptors(LifecycleLogInterceptor)
@Controller('notes')
@UseGuards(AuthGuard, RolesGuard)
@Roles('recruiter', 'viewer')
export class NotesController {
  constructor(private notesService: NotesService) {}

  @Get()
  findAll(@TenantId() tenantId: string, @Query() query: QueryNoteDto) {
    return this.notesService.findAll(tenantId, query);
  }

  @Get(':id')
  findById(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.notesService.findById(tenantId, id);
  }

  @Post()
  @Roles('recruiter')
  create(@TenantId() tenantId: string, @Body() dto: CreateNoteDto) {
    return this.notesService.create(tenantId, dto);
  }

  @Patch(':id')
  @Roles('recruiter')
  update(@TenantId() tenantId: string, @Param('id') id: string, @Body() dto: UpdateNoteDto) {
    return this.notesService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles('recruiter')
  delete(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.notesService.delete(tenantId, id);
  }
}