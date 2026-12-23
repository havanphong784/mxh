import crypto from "node:crypto";
import { BadRequestException, HttpStatus, Inject, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { v2 as cloudinary } from "cloudinary";
import { DomainException, ERROR_CODES } from "../../common/exceptions/domain.exception.js";
import type { EnvironmentVariables } from "../../config/env.validation.js";

export interface VerifiedMediaItem {
  publicId: string;
  url: string;
  type: "IMAGE" | "VIDEO" | "AUDIO";
  width: number | null;
  height: number | null;
  duration: number | null;
  order: number;
}

export interface VerifyMediaItemInput {
  publicId: string;
  version: string | number;
  signature: string;
  type: "IMAGE" | "VIDEO" | "AUDIO";
  width?: number;
  height?: number;
  duration?: number;
  order: number;
}

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    @Inject(ConfigService)
    private readonly configService?: ConfigService<EnvironmentVariables, true>,
  ) {
    cloudinary.config({
      cloud_name:
        this.configService?.get("CLOUDINARY_CLOUD_NAME", { infer: true }) ??
        process.env.CLOUDINARY_CLOUD_NAME,
      api_key:
        this.configService?.get("CLOUDINARY_API_KEY", { infer: true }) ??
        process.env.CLOUDINARY_API_KEY,
      api_secret:
        this.configService?.get("CLOUDINARY_API_SECRET", { infer: true }) ??
        process.env.CLOUDINARY_API_SECRET,
    });
  }

  verifyMediaItems(userId: string, mediaItems: VerifyMediaItemInput[]): VerifiedMediaItem[] {
    const apiSecret =
      this.configService?.get("CLOUDINARY_API_SECRET", { infer: true }) ??
      process.env.CLOUDINARY_API_SECRET;
    const cloudName =
      this.configService?.get("CLOUDINARY_CLOUD_NAME", { infer: true }) ??
      process.env.CLOUDINARY_CLOUD_NAME;
    if (!apiSecret || !cloudName) {
      throw new Error("Chưa cấu hình CLOUDINARY_API_SECRET hoặc CLOUDINARY_CLOUD_NAME");
    }
    const expectedPrefix = `mxh/${userId}/posts/`;
    const seenPublicIds = new Set<string>();

    return mediaItems.map((item) => {
      if (seenPublicIds.has(item.publicId)) {
        throw new BadRequestException(`Media ${item.publicId} bị trùng lặp`);
      }
      seenPublicIds.add(item.publicId);

      if (!item.publicId.startsWith(expectedPrefix)) {
        throw new BadRequestException(
          `Media ${item.publicId} không hợp lệ hoặc không thuộc quyền sở hữu của bạn`,
        );
      }
      const signaturePayload = `public_id=${item.publicId}&version=${item.version}${apiSecret}`;
      const expectedSignature = crypto.createHash("sha1").update(signaturePayload).digest("hex");
      if (item.signature !== expectedSignature) {
        throw new DomainException(
          ERROR_CODES.MEDIA_INVALID_SIGNATURE,
          `Chữ ký media ${item.publicId} không hợp lệ`,
          HttpStatus.BAD_REQUEST,
        );
      }
      const resourceType = item.type === "IMAGE" ? "image" : "video";
      const secureUrl = `https://res.cloudinary.com/${cloudName}/${resourceType}/upload/v${item.version}/${item.publicId}`;
      return {
        publicId: item.publicId,
        url: secureUrl,
        type: item.type,
        width: item.width ?? null,
        height: item.height ?? null,
        duration: item.duration ?? null,
        order: item.order,
      };
    });
  }

  verifyProfileImageReference(
    userId: string,
    folder: "avatars" | "banners",
    url?: string | null,
    publicId?: string | null,
  ): void {
    if (url === undefined && publicId === undefined) return;
    if (url === null && publicId === null) return;

    const cloudName =
      this.configService?.get("CLOUDINARY_CLOUD_NAME", { infer: true }) ??
      process.env.CLOUDINARY_CLOUD_NAME;
    const expectedPublicIdPrefix = `mxh/${userId}/${folder}/`;
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url ?? "");
    } catch {
      throw new BadRequestException("Tham chiếu ảnh hồ sơ không hợp lệ");
    }

    const uploadPrefix = `/${cloudName}/image/upload/`;
    const uploadPath = parsedUrl.pathname.startsWith(uploadPrefix)
      ? parsedUrl.pathname.slice(uploadPrefix.length)
      : "";
    const versionedPath = /^v\d+\/(.+)$/.exec(uploadPath)?.[1];
    const extension =
      publicId && versionedPath?.startsWith(`${publicId}.`)
        ? versionedPath.slice(publicId.length + 1)
        : "";
    const matchesAsset = versionedPath === publicId || /^[a-z0-9]+$/i.test(extension);

    if (
      !cloudName ||
      !url ||
      !publicId?.startsWith(expectedPublicIdPrefix) ||
      publicId.length === expectedPublicIdPrefix.length ||
      parsedUrl.protocol !== "https:" ||
      parsedUrl.hostname !== "res.cloudinary.com" ||
      parsedUrl.port ||
      parsedUrl.search ||
      parsedUrl.hash ||
      !matchesAsset
    ) {
      throw new BadRequestException("Tham chiếu ảnh hồ sơ không hợp lệ");
    }
  }

  async *listMessageImagePages(): AsyncGenerator<{ publicId: string; createdAt: string }[]> {
    let cursor: string | undefined;
    do {
      const result = await cloudinary.api.resources({
        resource_type: "image",
        type: "upload",
        prefix: "mxh/",
        max_results: 500,
        next_cursor: cursor,
      });
      const resources: { public_id: string; created_at: string }[] = result.resources;
      yield resources
        .filter((asset) => /^mxh\/[^/]+\/messages\//.test(asset.public_id))
        .map((asset) => ({ publicId: asset.public_id, createdAt: asset.created_at }));
      cursor = result.next_cursor;
    } while (cursor);
  }

  async deleteMessageImage(publicId: string): Promise<void> {
    if (!/^mxh\/[^/]+\/messages\/.+/.test(publicId))
      throw new BadRequestException("Ảnh không thuộc thư mục tin nhắn");
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });
    if (!["ok", "not found"].includes(result.result))
      throw new Error("Không xóa được ảnh tin nhắn");
  }

  async getImageMetadata(publicId: string): Promise<{
    public_id: string;
    version: number;
    resource_type: string;
    type: string;
    format: string;
    bytes: number;
    width: number;
    height: number;
  }> {
    const asset = await cloudinary.api.resource(publicId, {
      resource_type: "image",
      type: "upload",
    });
    return {
      public_id: String(asset.public_id),
      version: Number(asset.version),
      resource_type: String(asset.resource_type),
      type: String(asset.type),
      format: String(asset.format),
      bytes: Number(asset.bytes),
      width: Number(asset.width),
      height: Number(asset.height),
    };
  }

  generateUploadSignature(
    folderName: "avatars" | "banners" | "posts" | "messages",
    userId: string,
    mediaType: "image" | "video" | "audio" = "image",
  ) {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `mxh/${userId}/${folderName}`;
    const apiSecret =
      this.configService?.get("CLOUDINARY_API_SECRET", { infer: true }) ??
      process.env.CLOUDINARY_API_SECRET;

    if (!apiSecret) {
      throw new Error("Chưa cấu hình CLOUDINARY_API_SECRET");
    }

    const signature = cloudinary.utils.api_sign_request(
      {
        folder,
        timestamp,
      },
      apiSecret,
    );

    const resourceType = mediaType === "image" ? "image" : "video";

    return {
      signature,
      timestamp,
      apiKey:
        this.configService?.get("CLOUDINARY_API_KEY", { infer: true }) ??
        process.env.CLOUDINARY_API_KEY,
      cloudName:
        this.configService?.get("CLOUDINARY_CLOUD_NAME", { infer: true }) ??
        process.env.CLOUDINARY_CLOUD_NAME,
      folder,
      resourceType,
    };
  }

  async deleteFile(
    publicId?: string | null,
    mediaType: "IMAGE" | "VIDEO" | "AUDIO" = "IMAGE",
  ): Promise<void> {
    if (!publicId) return;

    try {
      const resourceType = mediaType === "IMAGE" ? "image" : "video";
      await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
      });
      this.logger.log(`Đã xóa media cũ trên Cloudinary: ${publicId}`);
    } catch (error) {
      this.logger.error(`Lỗi khi xóa file ${publicId}:`, error);
    }
  }

  async deleteUserFolder(userId: string): Promise<void> {
    try {
      const prefix = `mxh/${userId}/`;
      await cloudinary.api.delete_resources_by_prefix(prefix);
      await cloudinary.api.delete_folder(`mxh/${userId}`);
      this.logger.log(`Đã xóa toàn bộ tài nguyên trên Cloudinary của user: ${userId}`);
    } catch (error) {
      this.logger.error(`Lỗi khi xóa folder của user ${userId}:`, error);
    }
  }
}
