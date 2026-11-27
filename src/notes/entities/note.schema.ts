import { Document } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({
  collection: 'notes',
  versionKey: false,
  timestamps: true, // tự thêm createdAt, updatedAt
})
export class Note extends Document {
  @Prop({ type: Number, required: true })
  candidateId: number;

  @Prop({ type: String, required: true, trim: true, maxlength: 2000 })
  content: string;

  @Prop({ type: String, required: true })
  tenantId!: string;
}

export const NoteSchema = SchemaFactory.createForClass(Note);
NoteSchema.index({ tenantId: 1, candidateId: 1, createdAt: -1, _id: -1 });