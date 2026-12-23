# Tham chiếu scripts và dependencies

Đọc ba manifest ngày **05/12/2026**. Giữ nguyên lệnh và version/range khai báo, không đồng nghĩa phiên bản đã cài hoặc đã audit. [package-lock.json](../../../package-lock.json) khóa cây npm. Đọc [11](../11-cai-dat-va-cau-hinh.md), [12](../12-kiem-thu-va-chat-luong.md), [13](../13-trien-khai-va-van-hanh.md) trước lệnh có tác dụng dữ liệu.

## package.json

Nguồn: [package.json](../../../package.json). Name `mxh`, version `1.0.0`; type `không khai báo`, private `True`.

### Scripts

| Tên            | Lệnh nguyên văn                     |
| -------------- | ----------------------------------- |
| `dev`          | `turbo run dev`                     |
| `build`        | `turbo run build`                   |
| `format`       | `biome format --write .`            |
| `format:check` | `biome format .`                    |
| `check`        | `biome check --error-on-warnings .` |
| `check:write`  | `biome check --write .`             |
| `lint`         | `npm run check && turbo run lint`   |
| `test`         | `turbo run test`                    |
| `prepare`      | `husky`                             |

### devDependencies

| Package                           | Version/range khai báo |
| --------------------------------- | ---------------------- |
| `@biomejs/biome`                  | `^2.6.9`               |
| `@commitlint/cli`                 | `^21.2.4`              |
| `@commitlint/config-conventional` | `^21.2.4`              |
| `@types/pg`                       | `^8.23.1`              |
| `husky`                           | `^9.1.7`               |
| `lint-staged`                     | `^17.6.0`              |
| `prisma`                          | `8.0.0-rc.15`          |
| `turbo`                           | `^2.11.10`             |

**packageManager:**

```json
"npm@11.19.0"
```

**workspaces:**

```json
["backend", "frontend"]
```

**allowScripts:**

```json
{
  "@swc/core": true,
  "argon2": true,
  "esbuild": true,
  "msgpackr-extract@3.0.4": true,
  "unrs-resolver": true,
  "workerd@1.20260704.1": true
}
```

**overrides:**

```json
{
  "@prisma/dev": {
    "@hono/node-server": "2.1.9",
    "hono": "4.13.19",
    "valibot": "1.5.0",
    "lodash": "4.18.1"
  }
}
```

## backend/package.json

Nguồn: [backend/package.json](../../../backend/package.json). Name `backend`, version `1.0.0`; type `module`, private `không khai báo`.

### Scripts

| Tên                                | Lệnh nguyên văn                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `build`                            | `npm run contract:emit && tsc --noEmit`                                                                                                                                                                                                                                                                                                       |
| `lint`                             | `eslint --max-warnings=0`                                                                                                                                                                                                                                                                                                                     |
| `dev`                              | `node --watch --import @swc-node/register/esm-register src/index.ts`                                                                                                                                                                                                                                                                          |
| `test`                             | `npm run test:links && npm run test:posts && npm run test:auth && npm run test:notifications && npm run test:messaging && npm run test:media && npm run test:mail && npm run test:users && npm run test:gateway && npm run test:search && npm run test:retention && npm run test:idempotency && npm run test:module && npm run test:fixtures` |
| `test:links`                       | `node --import @swc-node/register/esm-register --test src/links/*.test.ts`                                                                                                                                                                                                                                                                    |
| `test:module`                      | `node --import @swc-node/register/esm-register --test src/app.module.test.ts`                                                                                                                                                                                                                                                                 |
| `test:fixtures`                    | `node --import @swc-node/register/esm-register --test src/testing/*.test.ts`                                                                                                                                                                                                                                                                  |
| `test:search`                      | `node --import @swc-node/register/esm-register src/common/search.test.ts`                                                                                                                                                                                                                                                                     |
| `test:idempotency`                 | `node --import @swc-node/register/esm-register --test src/common/idempotency/*.test.ts src/common/guards/*.test.ts src/common/filters/*.test.ts`                                                                                                                                                                                              |
| `test:auth`                        | `node --import @swc-node/register/esm-register --test src/auth/*.test.ts`                                                                                                                                                                                                                                                                     |
| `test:auth:integration`            | `node --import @swc-node/register/esm-register src/auth/auth.integration.ts`                                                                                                                                                                                                                                                                  |
| `test:gateway`                     | `node --import @swc-node/register/esm-register src/gateway/events.gateway.test.ts`                                                                                                                                                                                                                                                            |
| `test:mail`                        | `node --import @swc-node/register/esm-register src/mail/mail.service.test.ts`                                                                                                                                                                                                                                                                 |
| `test:media`                       | `node --import @swc-node/register/esm-register src/media/media.service.test.ts`                                                                                                                                                                                                                                                               |
| `test:notifications`               | `node --import @swc-node/register/esm-register --test src/notifications/*.test.ts`                                                                                                                                                                                                                                                            |
| `test:posts`                       | `node --import @swc-node/register/esm-register --test src/posts/*.test.ts`                                                                                                                                                                                                                                                                    |
| `test:posts:retention:integration` | `node --import @swc-node/register/esm-register src/posts/posts-retention.integration.ts`                                                                                                                                                                                                                                                      |
| `test:users`                       | `node --import @swc-node/register/esm-register --test src/users/*.test.ts`                                                                                                                                                                                                                                                                    |
| `purge:message-media`              | `node --import @swc-node/register/esm-register src/scripts/purge-message-media.ts`                                                                                                                                                                                                                                                            |
| `test:retention`                   | `node --import @swc-node/register/esm-register --test src/scripts/purge-retention.test.ts src/scripts/purge-message-media.test.ts`                                                                                                                                                                                                            |
| `contract:emit`                    | `prisma contract emit`                                                                                                                                                                                                                                                                                                                        |
| `purge:retention`                  | `node --import @swc-node/register/esm-register src/scripts/purge-retention.ts`                                                                                                                                                                                                                                                                |
| `reconcile:counters`               | `node --import @swc-node/register/esm-register src/scripts/reconcile-counters.ts`                                                                                                                                                                                                                                                             |
| `seed`                             | `node --import @swc-node/register/esm-register src/scripts/seed.ts`                                                                                                                                                                                                                                                                           |
| `seed:check`                       | `node --import @swc-node/register/esm-register src/scripts/seed-data.test.ts`                                                                                                                                                                                                                                                                 |
| `test:messaging`                   | `node --import @swc-node/register/esm-register --test src/messaging/*.test.ts`                                                                                                                                                                                                                                                                |
| `test:messaging:integration`       | `node --import @swc-node/register/esm-register src/messaging/messaging.integration.ts`                                                                                                                                                                                                                                                        |

### dependencies

| Package                      | Version/range khai báo |
| ---------------------------- | ---------------------- |
| `@fastify/cookie`            | `^11.1.2`              |
| `@js-temporal/polyfill`      | `^0.5.1`               |
| `@nestjs/common`             | `^12.0.3`              |
| `@nestjs/config`             | `^12.0.1`              |
| `@nestjs/core`               | `^12.0.3`              |
| `@nestjs/event-emitter`      | `^12.0.1`              |
| `@nestjs/jwt`                | `^12.0.2`              |
| `@nestjs/mapped-types`       | `^12.0.0`              |
| `@nestjs/platform-fastify`   | `^12.0.3`              |
| `@nestjs/platform-socket.io` | `^12.1.2`              |
| `@nestjs/throttler`          | `^6.7.1`               |
| `@nestjs/websockets`         | `^12.1.2`              |
| `@prisma/orm-postgres`       | `8.0.0-rc.11`          |
| `argon2`                     | `^0.45.1`              |
| `class-transformer`          | `^0.5.1`               |
| `class-validator`            | `^0.15.1`              |
| `cloudinary`                 | `^2.11.0`              |
| `dotenv`                     | `^18.0.1`              |
| `fastify`                    | `^5.12.5`              |
| `ipaddr.js`                  | `^2.5.0`               |
| `joi`                        | `^18.3.1`              |
| `nodemailer`                 | `^10.0.10`             |
| `parse5`                     | `^8.1.1`               |
| `parse5-sax-parser`          | `^8.0.1`               |
| `reflect-metadata`           | `^0.2.2`               |
| `rxjs`                       | `^7.8.2`               |
| `socket.io`                  | `^4.8.4`               |

### devDependencies

| Package              | Version/range khai báo |
| -------------------- | ---------------------- |
| `@eslint/js`         | `^9.39.5`              |
| `@prisma/cli-engine` | `0.4.0`                |
| `@swc-node/register` | `^1.12.1`              |
| `@swc/core`          | `^1.16.2`              |
| `@types/node`        | `^20.19.43`            |
| `@types/nodemailer`  | `^8.0.2`               |
| `eslint`             | `^9.39.5`              |
| `pino-pretty`        | `^13.1.3`              |
| `typescript`         | `^6.0.3`               |
| `typescript-eslint`  | `^8.72.1`              |

**license:**

```json
"ISC"
```

## frontend/package.json

Nguồn: [frontend/package.json](../../../frontend/package.json). Name `frontend`, version `2.0.0`; type `module`, private `True`.

### Scripts

| Tên               | Lệnh nguyên văn                                     |
| ----------------- | --------------------------------------------------- |
| `dev`             | `vite`                                              |
| `build`           | `tsc --noEmit && vite build`                        |
| `preview`         | `vite preview`                                      |
| `start`           | `vite preview`                                      |
| `lint`            | `eslint src checks vite.config.ts --max-warnings=0` |
| `test`            | `node --test checks/*.test.ts`                      |
| `test:browser`    | `node checks/browser.test.mjs`                      |
| `test:appearance` | `node checks/appearance.test.mjs`                   |
| `test:live`       | `node checks/live.test.mjs`                         |

### dependencies

| Package                    | Version/range khai báo |
| -------------------------- | ---------------------- |
| `@radix-ui/react-select`   | `^2.5.1`               |
| `@radix-ui/react-slot`     | `^1.5.4`               |
| `@solar-icons/react`       | `^2.8.0`               |
| `@tanstack/react-query`    | `^5.108.9`             |
| `class-variance-authority` | `^0.7.1`               |
| `clsx`                     | `^2.1.1`               |
| `motion`                   | `^15.0.3`              |
| `react`                    | `^19.2.8`              |
| `react-dom`                | `^19.2.8`              |
| `react-router-dom`         | `^7.18.8`              |
| `socket.io-client`         | `^4.8.4`               |
| `tailwind-merge`           | `^3.7.3`               |
| `zustand`                  | `^5.1.0`               |

### devDependencies

| Package                     | Version/range khai báo |
| --------------------------- | ---------------------- |
| `@tailwindcss/vite`         | `^4.3.5`               |
| `@types/node`               | `^20.19.43`            |
| `@types/react`              | `^19.3.0`              |
| `@types/react-dom`          | `^19.3.0`              |
| `eslint`                    | `^9.39.5`              |
| `eslint-plugin-react-hooks` | `^7.1.1`               |
| `playwright`                | `^1.65.1`              |
| `tailwindcss`               | `^4.3.5`               |
| `typescript`                | `^5.9.3`               |
| `typescript-eslint`         | `^8.73.0`              |
| `vite`                      | `^8.3.8`               |

**engines:**

```json
{
  "node": ">=22.18.0"
}
```

## Cách dùng và cập nhật

- Scripts gốc chạy tại root; chọn workspace bằng -w backend/frontend. Tham số script sau --. Không giả định backend có start hoặc prisma migrate deploy.
- Purge retention, reconcile, seed và purge media --apply ghi dữ liệu; đọc runbook trước. Backend build emit contract, không tạo dist JavaScript.
- SWC ở devDependencies nhưng source runtime cần nó; không tự cắt devDependencies trong image.
- Overrides chỉ có phạm vi hiển thị, không phải bằng chứng audit. Backend khai báo ISC, chưa suy ra giấy phép chung.

Tổng **45 scripts**, **68 mục dependency trực tiếp** (theo workspace/loại; có thể trùng tên). Khi manifest đổi, sinh lại bảng và so với CI/Docker/README.
