import { Document, Types } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'notes', versionKey: false, timestamps: true })
export class Note extends Document {
  @Prop({ type: String, required: true })
  tenantId!: string;

  @Prop({ type: Types.ObjectId, ref: 'Candidate', required: true })
  candidateId!: Types.ObjectId;

  @Prop({ type: String, required: true })
  authorId!: string;

  @Prop({ type: String, required: true, trim: true, minlength: 1, maxlength: 2000 })
  content!: string;
}

export const NoteSchema = SchemaFactory.createForClass(Note);
NoteSchema.index({ tenantId: 1, candidateId: 1, createdAt: -1, _id: -1 });