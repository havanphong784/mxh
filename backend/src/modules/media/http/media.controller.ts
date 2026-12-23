import { Controller, Get, Inject, Query, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { CurrentUser } from "../../../common/http/current-user.decorator.js";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { UploadSignatureQueryDto } from "../dto/upload-signature-query.dto.js";
import { MediaService } from "../media.service.js";

export interface UploadSignatureResponseDto {
  signature: string;
  timestamp: number;
  apiKey: string | undefined;
  cloudName: string | undefined;
  folder: string;
  resourceType: string;
}

@Controller("media")
export class MediaController {
  constructor(@Inject(MediaService) private readonly mediaService: MediaService) {}

  @Get("upload-signature")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 25, ttl: 60000 } })
  getUploadSignature(
    @CurrentUser("sub") userId: string,
    @Query() query: UploadSignatureQueryDto,
  ): UploadSignatureResponseDto {
    return this.mediaService.generateUploadSignature(query.folder, userId, query.mediaType);
  }
}
