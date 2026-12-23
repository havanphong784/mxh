import { Module } from "@nestjs/common";
import { AuthModule } from "../../auth/auth.module.js";
import { PostsModule } from "../../posts/posts.module.js";
import { UsersModule } from "../users.module.js";
import { UsersController } from "./users.controller.js";

@Module({
  imports: [UsersModule, AuthModule, PostsModule],
  controllers: [UsersController],
})
export class UsersHttpModule {}
