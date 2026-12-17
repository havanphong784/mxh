import { Controller, Get, Inject, Query } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { IsString, MaxLength } from "class-validator";
import { LinksService } from "./links.service.js";

export class LinkPreviewQuery {
  @IsString()
  @MaxLength(2048)
  url!: string;
}

@Controller("links")
export class LinksController {
  constructor(@Inject(LinksService) private readonly links: LinksService) {}

  @Get("preview")
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async preview(@Query() query: LinkPreviewQuery) {
    return { preview: await this.links.preview(query.url) };
  }
}
