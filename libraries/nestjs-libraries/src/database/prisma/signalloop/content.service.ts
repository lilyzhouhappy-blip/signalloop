import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { SignalContentRepository } from './content.repository';
import { SignalContentDto } from '@gitroom/nestjs-libraries/dtos/signalloop/content.dto';

@Injectable()
export class SignalContentService {
  constructor(private readonly repository: SignalContentRepository) {}
  list(orgId: string, cursor?: string) {
    return this.repository.list(orgId, cursor);
  }
  accounts(orgId: string) {
    return this.repository.accounts(orgId);
  }
  snapshots(orgId: string, id: string) {
    return this.repository.snapshots(orgId, id);
  }
  save(orgId: string, dto: SignalContentDto) {
    if (dto.workspaceId !== orgId)
      throw new ConflictException(
        'The active workspace changed. Export your draft before reloading the workspace.'
      );
    if (['Scheduled', 'Published'].includes(dto.status) && !dto.scheduledAt)
      throw new BadRequestException(
        'Choose a date for scheduled or published content.'
      );
    if (dto.variant && !dto.experiment.trim())
      throw new BadRequestException(
        'An experiment name is required for variants.'
      );
    return this.repository.save(orgId, {
      ...dto,
      experiment: dto.experiment.trim(),
      tags: [...new Set(dto.tags.map((tag) => tag.trim()).filter(Boolean))],
    });
  }
}
