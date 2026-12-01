import {
  Body,
  ConflictException,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UsePipes,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { Organization } from '@prisma/client';
import { ApiTags } from '@nestjs/swagger';
import { GetOrgFromRequest } from '@gitroom/nestjs-libraries/user/org.from.request';
import { SignalContentService } from '@gitroom/nestjs-libraries/database/prisma/signalloop/content.service';
import { SignalContentDto } from '@gitroom/nestjs-libraries/dtos/signalloop/content.dto';
import { SignalGenerateDto } from '@gitroom/nestjs-libraries/dtos/signalloop/generate.dto';
import { SignalAiService } from '@gitroom/nestjs-libraries/openai/signalloop.ai.service';
import { Throttle } from '@nestjs/throttler';
import { WorkspaceThrottlerGuard } from '@gitroom/nestjs-libraries/throttler/throttler.provider';

@ApiTags('SignalLoop')
@Controller('/signalloop')
export class SignalLoopController {
  constructor(
    private readonly service: SignalContentService,
    private readonly ai: SignalAiService
  ) {}

  @Get('/ai/providers')
  providers() {
    return this.ai.providers();
  }

  @Post('/ai/generate')
  @UseGuards(WorkspaceThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    })
  )
  generate(@Body() dto: SignalGenerateDto) {
    return this.ai.generate(dto);
  }

  @Get('/context')
  context(@GetOrgFromRequest() org: Organization) {
    return { id: org.id, name: org.name };
  }

  @Get('/content')
  list(
    @GetOrgFromRequest() org: Organization,
    @Query('cursor') cursor?: string,
    @Query('workspaceId') workspaceId?: string
  ) {
    if (workspaceId && workspaceId !== org.id)
      throw new ConflictException(
        'The active workspace changed. Reload before continuing.'
      );
    return this.service.list(org.id, cursor);
  }

  @Post('/content')
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    })
  )
  save(@GetOrgFromRequest() org: Organization, @Body() dto: SignalContentDto) {
    return this.service.save(org.id, dto);
  }

  @Get('/accounts')
  accounts(
    @GetOrgFromRequest() org: Organization,
    @Query('workspaceId') workspaceId?: string
  ) {
    if (workspaceId && workspaceId !== org.id)
      throw new ConflictException(
        'The active workspace changed. Reload before continuing.'
      );
    return this.service.accounts(org.id);
  }

  @Get('/content/:id/snapshots')
  snapshots(
    @GetOrgFromRequest() org: Organization,
    @Param('id', ParseUUIDPipe) id: string
  ) {
    return this.service.snapshots(org.id, id);
  }
}
