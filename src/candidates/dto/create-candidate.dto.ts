import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateCandidateDto {
  @Transform(trim)
  @IsString()
  @Length(1, 200)
  fullName!: string;

  @Transform(trim)
  @IsEmail()
  email!: string;
}