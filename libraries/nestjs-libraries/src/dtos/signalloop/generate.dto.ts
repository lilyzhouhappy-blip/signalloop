import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';

export class SignalGenerateDto {
  @IsIn(['openai', 'deepseek', 'custom'])
  provider: string;

  @IsIn(['text', 'image'])
  kind: 'text' | 'image';

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  model: string;

  @IsString()
  @MinLength(5)
  @MaxLength(12000)
  prompt: string;

  @IsIn(['Instagram', 'YouTube', 'X', 'LinkedIn', 'Xiaohongshu', 'Douyin'])
  channel: string;

  @IsIn(['English', 'Chinese', 'Match the source'])
  language: string;
}
