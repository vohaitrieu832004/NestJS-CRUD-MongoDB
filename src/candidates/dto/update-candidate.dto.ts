import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, Length } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UpdateCandidateDto {
  @IsOptional() @Transform(trim) @IsString() @Length(1, 200)
  fullName?: string;

  @IsOptional() @Transform(trim) @IsEmail()
  email?: string;
}