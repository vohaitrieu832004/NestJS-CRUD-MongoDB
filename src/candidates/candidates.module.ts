import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CandidatesController } from './candidates.controller.js';
import { CandidatesService } from './candidates.service.js';
import { Candidate, CandidateSchema } from './entities/candidate.schema.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Candidate.name, schema: CandidateSchema }])],
  controllers: [CandidatesController],
  providers: [CandidatesService],
  exports: [CandidatesService], 
})
export class CandidatesModule {}