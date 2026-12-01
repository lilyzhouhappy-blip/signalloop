import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { signalChannelNames } from '@gitroom/helpers/signalloop/channels';

export class SignalContentDto {
  @IsUUID()
  workspaceId: string;

  @IsUUID()
  id: string;

  @IsInt()
  @Min(0)
  revision: number;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(180)
  title: string;

  @IsString()
  @MaxLength(50000)
  body: string;

  @IsIn(signalChannelNames)
  channel: string;

  @IsIn(['Idea', 'Draft', 'Scheduled', 'Published', 'Archived'])
  status: string;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string | null;

  @IsArray()
  @ArrayMaxSize(30)
  @ArrayUnique()
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  tags: string[];

  @IsString()
  @MaxLength(120)
  experiment: string;

  @IsIn(['', 'A', 'B'])
  variant: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  impressions?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  interactions?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  integrationId?: string | null;

  @IsOptional()
  @IsUUID()
  parentId?: string | null;
}
