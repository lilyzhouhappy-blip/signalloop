import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaRepository, PrismaTransaction } from '../prisma.service';
import { SignalContentDto } from '@gitroom/nestjs-libraries/dtos/signalloop/content.dto';
import { signalChannelProviders } from '@gitroom/helpers/signalloop/channels';

@Injectable()
export class SignalContentRepository {
  constructor(
    private readonly repository: PrismaRepository<
      'signalContent' | 'integration' | 'signalMetricSnapshot'
    >,
    private readonly transaction: PrismaTransaction
  ) {}

  async list(organizationId: string, cursor?: string) {
    const records = await this.repository.model.signalContent.findMany({
      where: { organizationId, ...(cursor ? { id: { gt: cursor } } : {}) },
      orderBy: { id: 'asc' },
      take: 101,
    });
    return {
      records: records.slice(0, 100),
      nextCursor: records.length > 100 ? records[99].id : null,
    };
  }

  accounts(organizationId: string) {
    return this.repository.model.integration.findMany({
      where: { organizationId, deletedAt: null },
      select: {
        id: true,
        name: true,
        providerIdentifier: true,
        disabled: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async snapshots(organizationId: string, id: string) {
    const record = await this.repository.model.signalContent.findFirst({
      where: { id, organizationId },
    });
    if (!record) throw new NotFoundException('Content not found.');
    return this.repository.model.signalMetricSnapshot.findMany({
      where: { contentId: id },
      orderBy: { recordedAt: 'desc' },
      take: 100,
    });
  }

  async save(organizationId: string, dto: SignalContentDto) {
    return this.transaction.model.$transaction(async (tx) => {
      if (dto.integrationId) {
        const account = await tx.integration.findFirst({
          where: {
            id: dto.integrationId,
            organizationId,
            deletedAt: null,
            disabled: false,
          },
        });
        if (!account)
          throw new BadRequestException(
            'Choose an active account in this workspace.'
          );
        if (
          !signalChannelProviders[dto.channel]?.includes(
            account.providerIdentifier
          )
        )
          throw new BadRequestException(
            'The connected account does not match this channel.'
          );
      }
      if (dto.parentId) {
        const parent = await tx.signalContent.findFirst({
          where: { id: dto.parentId, organizationId },
        });
        if (!parent || parent.parentId || dto.parentId === dto.id)
          throw new BadRequestException(
            'Choose a root content record in this workspace.'
          );
      }
      const existing = await tx.signalContent.findFirst({
        where: { id: dto.id, organizationId },
      });
      const { id, revision, scheduledAt, workspaceId, ...fields } = dto;
      const data = {
        ...fields,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        integrationId: dto.integrationId || null,
        parentId: dto.parentId || null,
        impressions: dto.impressions ?? null,
        interactions: dto.interactions ?? null,
      };
      if (!existing && revision !== 0)
        throw new NotFoundException('Content not found.');
      if (!existing) {
        // A client-generated ID must never turn another workspace's row into an update.
        const collision = await tx.signalContent.findUnique({ where: { id } });
        if (collision)
          throw new ConflictException(
            'Content ID already exists. Create a new record.'
          );
        await tx.signalContent.create({
          data: { ...data, id, organizationId },
        });
      } else {
        const result = await tx.signalContent.updateMany({
          where: { id, organizationId, revision },
          data: { ...data, revision: { increment: 1 } },
        });
        if (!result.count)
          throw new ConflictException(
            'This content changed in another session. Close the editor and reopen the latest version.'
          );
      }
      if (
        (!existing &&
          (data.impressions !== null || data.interactions !== null)) ||
        (existing &&
          (existing.impressions !== data.impressions ||
            existing.interactions !== data.interactions))
      ) {
        await tx.signalMetricSnapshot.create({
          data: {
            contentId: id,
            impressions: data.impressions,
            interactions: data.interactions,
          },
        });
      }
      return tx.signalContent.findUniqueOrThrow({ where: { id } });
    });
  }
}
