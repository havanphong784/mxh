import "reflect-metadata";
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ConfigService } from "@nestjs/config";
import type SMTPTransport from "nodemailer/lib/smtp-transport/index.js";
import type { EnvironmentVariables } from "../../config/env.validation.js";
import { stub } from "../../testing/stub.js";
import { MailService } from "./mail.service.js";

function transportFor(service: MailService) {
  // biome-ignore lint/complexity/useLiteralKeys: Bracket access keeps the private test seam checked by TypeScript.
  return service["transporter"];
}
function loggerFor(service: MailService) {
  // biome-ignore lint/complexity/useLiteralKeys: Observe private log output without exposing it in the public service API.
  return service["logger"];
}

function mockConfigService(
  overrides: Partial<EnvironmentVariables> = {},
): ConfigService<EnvironmentVariables, true> {
  const env: Partial<EnvironmentVariables> = {
    NODE_ENV: "development",
    SMTP_HOST: "smtp.gmail.com",
    SMTP_USER: "test@test.com",
    SMTP_PASS: "test-pass",
    EMAIL_FROM: "no-reply@mxh.local",
    ...overrides,
  };
  // Keep missing fixture values undefined instead of falling back to CI's process.env.
  return stub<ConfigService<EnvironmentVariables, true>>({
    get: (key: keyof EnvironmentVariables) => env[key],
  });
}

test("SMTP port 465 defaults to a secure transport when SMTP_SECURE is unset", () => {
  const service = new MailService(mockConfigService({ SMTP_PORT: 465 }));
  const options = transportFor(service).options as SMTPTransport.Options;

  assert.equal(options.port, 465);
  assert.equal(options.secure, true);
});

test("a non-465 SMTP port defaults to a non-secure transport", () => {
  const service = new MailService(mockConfigService({ SMTP_PORT: 587 }));
  assert.equal((transportFor(service).options as SMTPTransport.Options).secure, false);
});

test("an explicit SMTP_SECURE value overrides the port-derived default", () => {
  const explicitlyInsecure = new MailService(
    mockConfigService({ SMTP_PORT: 465, SMTP_SECURE: false }),
  );
  const explicitlySecure = new MailService(
    mockConfigService({ SMTP_PORT: 587, SMTP_SECURE: true }),
  );

  assert.equal((transportFor(explicitlyInsecure).options as SMTPTransport.Options).secure, false);
  assert.equal((transportFor(explicitlySecure).options as SMTPTransport.Options).secure, true);
});

test("production refuses to start without SMTP credentials", () => {
  assert.throws(
    () =>
      new MailService(
        mockConfigService({
          NODE_ENV: "production",
          SMTP_USER: undefined,
          SMTP_PASS: undefined,
        }),
      ),
    /SMTP/,
  );
});

test("production refuses to start with example SMTP credentials", () => {
  assert.throws(
    () =>
      new MailService(
        mockConfigService({
          NODE_ENV: "production",
          SMTP_USER: "sender@example.test",
          SMTP_PASS: "your-gmail-app-password",
        }),
      ),
    /SMTP/,
  );
});

test("SMTP delivery failures never write the OTP to logs in production", async () => {
  const service = new MailService(
    mockConfigService({
      NODE_ENV: "production",
      SMTP_USER: "sender@example.test",
      SMTP_PASS: "configured",
    }),
  );
  transportFor(service).sendMail = async () => {
    throw new Error("SMTP unavailable");
  };
  const messages: string[] = [];
  loggerFor(service).warn = (message: string) => messages.push(message);
  loggerFor(service).error = (message: string) => messages.push(message);

  assert.equal(await service.sendOtpEmail("user@example.test", "123456"), false);
  assert.equal(messages.join(" ").includes("123456"), false);
});
