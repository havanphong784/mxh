import { Module } from "@nestjs/common";
import { AuthModule } from "../../auth/auth.module.js";
import { MediaModule } from "../media.module.js";
import { MediaController } from "./media.controller.js";

@Module({
  imports: [MediaModule, AuthModule],
  controllers: [MediaController],
})
export class MediaHttpModule {}
