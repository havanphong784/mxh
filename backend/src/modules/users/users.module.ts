import { Module } from "@nestjs/common";
import { MediaModule } from "../media/media.module.js";
import { UsersRepository } from "./users.repository.js";
import { UsersService } from "./users.service.js";
import { UsersAuthService } from "./users-auth.service.js";

@Module({
  imports: [MediaModule],
  providers: [UsersService, UsersAuthService, UsersRepository],
  exports: [UsersService, UsersAuthService],
})
export class UsersModule {}
