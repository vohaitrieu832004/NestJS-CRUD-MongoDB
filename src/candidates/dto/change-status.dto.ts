import { IsIn } from 'class-validator';

export class ChangeStatusDto {
  @IsIn(['new', 'interviewing', 'hired', 'rejected'])
  status!: string;
}