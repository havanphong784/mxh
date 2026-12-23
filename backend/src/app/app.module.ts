import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { ThrottlerModule } from "@nestjs/throttler";
import { TieredThrottlerGuard } from "../common/guards/tiered-throttler.guard.js";
import { IdempotencyInterceptor } from "../common/idempotency/idempotency.interceptor.js";
import { IdempotencyService } from "../common/idempotency/idempotency.service.js";
import { envValidationSchema } from "../config/env.validation.js";
import { AuthModule } from "../modules/auth/auth.module.js";
import { GatewayModule } from "../modules/gateway/gateway.module.js";
import { LinksModule } from "../modules/links/links.module.js";
import { MediaHttpModule } from "../modules/media/http/media-http.module.js";
import { MessagingModule } from "../modules/messaging/messaging.module.js";
import { NotificationsModule } from "../modules/notifications/notifications.module.js";
import { PostsModule } from "../modules/posts/posts.module.js";
import { UsersHttpModule } from "../modules/users/http/users-http.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    EventEmitterModule.forRoot(),
    PrismaModule,
    AuthModule,
    MediaHttpModule,
    LinksModule,
    UsersHttpModule,
    GatewayModule,
    ThrottlerModule.forRoot([
      {
        name: "default",
        ttl: 60000,
        limit: 100,
      },
    ]),
    PostsModule,
    NotificationsModule,
    MessagingModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    IdempotencyService,
    {
      provide: APP_GUARD,
      useClass: TieredThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: IdempotencyInterceptor,
    },
  ],
})
export class AppModule {}
