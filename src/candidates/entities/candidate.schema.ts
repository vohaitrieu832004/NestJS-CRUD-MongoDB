import { Document } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type CandidateStatus = 'new' | 'interviewing' | 'hired' | 'rejected';

@Schema({ collection: 'candidates', versionKey: false, timestamps: true })
export class Candidate extends Document {
  @Prop({ type: String, required: true })
  tenantId!: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 200 })
  fullName!: string;

  @Prop({ type: String, required: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ type: String, enum: ['new', 'interviewing', 'hired', 'rejected'], default: 'new' })
  status!: CandidateStatus;
}

export const CandidateSchema = SchemaFactory.createForClass(Candidate);
CandidateSchema.index({ tenantId: 1, email: 1 }, { unique: true });
CandidateSchema.index({ tenantId: 1, status: 1, createdAt: -1, _id: -1 });