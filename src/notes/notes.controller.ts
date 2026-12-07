import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { NotesService } from './notes.service.js';
import { CreateNoteDto } from './dto/create-note.dto.js';
import { UpdateNoteDto } from './dto/update-note.dto.js';
import { QueryCandidateDto } from '../candidates/dto/query-candidate.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { TenantId } from '../auth/tenant-id.decorator.js';
import { UserId } from '../auth/user-id.decorator.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('notes')
@ApiBearerAuth()
@Controller()
@UseGuards(AuthGuard, RolesGuard)
@Roles('recruiter', 'viewer')
export class NotesController {
  constructor(private service: NotesService) {}

  @Get('candidates/:candidateId/notes')
  list(@TenantId() t: string, @Param('candidateId') cid: string, @Query() q: QueryCandidateDto) {
    return this.service.findByCandidate(t, cid, q);
  }

  @Post('candidates/:candidateId/notes')
  @Roles('recruiter')
  create(@TenantId() t: string, @UserId() u: string, @Param('candidateId') cid: string,
         @Body() dto: CreateNoteDto) {
    return this.service.create(t, u, cid, dto);
  }

  @Patch('notes/:id')
  @Roles('recruiter')
  update(@TenantId() t: string, @Param('id') id: string, @Body() dto: UpdateNoteDto) {
    return this.service.update(t, id, dto);
  }

  @Delete('notes/:id')
  @Roles('recruiter')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@TenantId() t: string, @Param('id') id: string) {
    return this.service.delete(t, id);
  }
}