import "reflect-metadata";
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { NestFactory } from "@nestjs/core";
import { MediaController } from "../modules/media/http/media.controller.js";
import { UsersController } from "../modules/users/http/users.controller.js";
import { PrismaService } from "../prisma/prisma.service.js";

// Validate the real module graph and runtime injection tokens without opening a DB connection.
test("application module resolves runtime providers without external services", async () => {
  const fixture = {
    NODE_ENV: "test",
    DATABASE_URL: "postgresql://localhost/mxh_quality_test",
    JWT_ACCESS_SECRET: "fixture-access-secret-at-least-32-characters",
    JWT_REFRESH_SECRET: "fixture-refresh-secret-at-least-32-characters",
    COOKIE_SECRET: "fixture-cookie-secret-at-least-32-characters",
    SMTP_HOST: "mailhog",
    SMTP_PORT: "1025",
    SMTP_SECURE: "false",
    SMTP_USER: "quality@example.com",
    SMTP_PASS: "fixture-password",
    EMAIL_FROM: "quality@example.com",
    CLOUDINARY_CLOUD_NAME: "quality-fixture",
    CLOUDINARY_API_KEY: "fixture",
    CLOUDINARY_API_SECRET: "fixture",
  };
  const previous = new Map(Object.keys(fixture).map((key) => [key, process.env[key]]));
  Object.assign(process.env, fixture);
  const connect = mock.method(PrismaService.prototype, "onModuleInit", async () => {});
  const close = mock.method(PrismaService.prototype, "onModuleDestroy", async () => {});
  try {
    const { AppModule } = await import("./app.module.js");
    const app = await NestFactory.createApplicationContext(AppModule, {
      logger: false,
      abortOnError: false,
    });
    try {
      assert.ok(app.get(PrismaService));
      assert.ok(app.get(UsersController));
      assert.ok(app.get(MediaController));
      assert.equal(connect.mock.callCount(), 1);
    } finally {
      await app.close();
    }
    assert.equal(close.mock.callCount(), 1);
  } finally {
    connect.mock.restore();
    close.mock.restore();
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
