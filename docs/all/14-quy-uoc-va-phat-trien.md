# 14. Quy ước và quy trình phát triển

Đối chiếu source ngày **05/12/2026**. Quy tắc thực thi lấy từ config và scripts; [quy ước cũ](../04-conventions.md) cung cấp bối cảnh khi không mâu thuẫn hiện trạng.

## Cấu trúc và công cụ

Npm workspaces tại gốc là luồng cài/build/test chính, `packageManager=npm@11.19.0`; giữ `package-lock.json` đồng bộ. Backend còn pnpm lock/workspace như tài sản có sẵn, nhưng CI và Dockerfile dùng npm. Không đổi hệ package manager chỉ vì thấy nhiều lockfile. Danh mục chính xác ở [phụ lục tooling](reference/tooling.md).

[Biome](../../biome.json) cấu hình 2 spaces, lineWidth 100, double quote, semicolon, trailing comma. Biome check bật recommended rules và organize imports; format chỉ định dạng. Loại trừ node_modules/dist/coverage/migrations/d.ts và contract sinh. Không sửa file generated để “chữa lint”; sửa đầu vào và emit theo công cụ.

Backend [ESLint](../../backend/eslint.config.mjs) dùng recommended JS/TypeScript, no-explicit-any và unused-vars là warn, tham số bắt đầu underscore được bỏ qua theo rule. Script `--max-warnings=0` biến warning thành thất bại gate. Frontend [ESLint](../../frontend/eslint.config.mjs) thêm Rules of Hooks/exhaustive-deps cho source React, cũng chạy zero warnings. Không tắt warning toàn cục để tránh sửa dependency của hook.

[Backend TypeScript](../../backend/tsconfig.json) strict, ES2024/NodeNext, decorators và metadata. Import nội bộ viết đuôi .js trong source .ts theo cấu hình ESM hiện có. [Frontend TypeScript](../../frontend/tsconfig.json) strict, ES2022, bundler, react-jsx, noEmit; include cả checks và vite.config.ts. Tôn trọng ranh giới server/client: secret chỉ ở backend, UI chỉ nhận cấu hình public.

## Git và hooks

[Commitlint](../../commitlint.config.mjs) chấp nhận feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert; subject-case tắt. Ví dụ: `docs: bổ sung tài liệu vận hành`. Scope không bị giới hạn bởi rule đã comment. Cấu hình kế thừa `@commitlint/config-conventional` và chỉ override các rule được khai báo; không suy ra giới hạn header 72 ký tự từ tài liệu cũ khi config local không đặt giá trị đó.

[pre-commit](../../.husky/pre-commit) chạy `npx lint-staged` rồi `npm run format` trên toàn repository. Vì vậy hook có thể định dạng file ngoài phần đã stage; kiểm tra lại diff/staging trước commit. [lint-staged](../../.lintstagedrc.json) liệt kê JS/TS/JSON/CSS/Markdown/YAML; [commit-msg](../../.husky/commit-msg) chạy commitlint. Hooks hỗ trợ local, không thay thế quality CI.

Quy trình làm việc đề nghị: nhánh theo việc cần làm, thay đổi phạm vi rõ ràng, đọc diff trước khi commit; ghi trong PR vấn đề, hành vi sau sửa, kiểm chứng và giới hạn. Lượt biên soạn tài liệu hiện tại không tạo commit, merge hoặc publish.

## Đọc quy ước cũ cùng config hiện tại

| Chỉ dẫn trong tài liệu gốc                               | Cách áp dụng theo checkout                                                                                                                                       |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tên file component PascalCase                            | Component hiện có trong các file như `social/post.tsx`, `inbox/thread.tsx`; giữ tên đang được import, không đổi file chỉ để khớp ví dụ cũ                        |
| Import qua alias `@/`, ví dụ `apiClient`/`PrismaService` | Hai tsconfig không khai báo `paths` alias `@/`; frontend dùng client ở `api.ts`, backend dùng import tương đối đuôi `.js`. Đọc caller thật trước khi thêm import |
| Nhóm import thành bốn tầng                               | Biome bật organize imports; quy trình format/check hiện có là bằng chứng rule thực thi, không phải mọi ví dụ trong docs cũ đều được linter áp đặt                |
| Cột DB `snake_case`                                      | Contract/migration hiện dùng tên bảng lowerCamelCase và cột camelCase; kiểm tra [05](05-co-so-du-lieu.md) trước viết SQL                                         |
| Public API phải có return type tường minh                | Là chỉ dẫn thiết kế trong docs gốc; ESLint hiện không khai báo rule bắt mọi public method ghi return type. Strict typecheck vẫn được build thực thi              |

Các khác biệt này cần được đọc khi sửa code; giữ nguyên tài liệu gốc theo phạm vi lượt biên soạn. Quy tắc trong config, hành vi source và khuyến nghị phát triển có mức bằng chứng khác nhau.

## Thêm hoặc sửa một tính năng

| Bước             | Công việc và đầu ra                                                                                                                                |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Xác định hành vi | Viết actor, điều kiện trước/sau, quyền, nhánh lỗi và tiêu chí nghiệm thu; tra [01](01-tong-quan-va-yeu-cau.md) và lịch sử trước khi chọn giải pháp |
| Kiểm tra dữ liệu | Đọc contract, uniqueness/FK/index, transaction và retry; nếu đổi schema thì emit/plan migration bằng phiên bản CLI của repo                        |
| Backend          | Đặt DTO/controller trong module, giữ service sở hữu nghiệp vụ và repository sở hữu truy vấn; guard không thay thế kiểm tra quyền tài nguyên        |
| API              | Giữ chính xác method/path/status, loại pagination, lỗi, idempotency và permission; cập nhật [06](06-api-http.md)                                   |
| Side effects     | Phát event sau DB commit; định nghĩa payload tối thiểu, việc cần query lại, hành vi khi fail; không giả sử event trong process bền vững            |
| Frontend         | Dùng api client chung; loading/empty/error/retry, abort/epoch khi đổi user/route; xác định draft và optimistic state                               |
| Bảo mật          | So quyền root/reply, membership, public media, session revoked và upload proof đúng loại; kiểm tra cả REST và socket                               |
| Kiểm thử         | Chọn unit/transport/DB/browser/live phù hợp [12](12-kiem-thu-va-chat-luong.md); giữ ca hồi quy cho nhánh lỗi/race thực                             |
| Bàn giao         | Cập nhật tài liệu sở hữu, kiểm kê và plan; ghi lệnh đã chạy, services/fixture, skip và rủi ro còn lại                                              |

Module/hook đang có là mẫu tổ chức thực tế, không phải quy định mọi chức năng phải nhân bản mọi lớp. Thay đổi nhỏ giữ cấu trúc dễ đọc và tái dùng chỗ đã có. Các NestJS package mới không có trong manifest không được coi là đã được dự án sử dụng.

## Thay dữ liệu và migration

Sửa [contract.prisma](../../backend/src/prisma/contract.prisma), emit bằng script backend, kiểm tra generated contract/d.ts, lập migration theo CLI Prisma 8 RC trong [11](11-cai-dat-va-cau-hinh.md). Đọc ops/migration source trước áp dụng; kiểm tra trên DB riêng, đường nâng cấp từ version cũ và dữ liệu không thỏa unique/FK. Không thay migration đã dùng ở môi trường chung mà chưa có kế hoạch đồng bộ.

Khóa và counters cần kiểm tra ở cả mutation, mapper và reconciliation. Reply tombstone vẫn có thể giữ quan hệ; xóa trực tiếp chỉ dựa isDeleted sẽ phá thread. Message media reservation phải dùng cùng khóa với send; không tự xóa cloud trong transaction mở. Xem [04](04-backend-va-nghiep-vu.md), [05](05-co-so-du-lieu.md) và [09](09-nhan-tin-va-media.md).

## Giao diện, nội dung và khả năng tiếp cận

Cập nhật hướng dẫn giao diện ngày **10/12/2026**: theo [design.md](../../design.md), giao diện Liquid Glass dùng Inter local, nền ảnh/video, màu accent teal/mint, mặc định tối và có sáng/tối/theo thiết bị. main.tsx nạp style.css rồi appearance.css; tokens.css/base.css là nền tảng, appearance.css áp font, vật liệu và bố cục hiện hành. Đọc selector của feature cùng lớp appearance để xác định cascade. Dùng nhãn tiếng Việt rõ nghĩa, button/link đúng mục đích, focus nhìn được, dialog có cách đóng, trạng thái lỗi không chỉ dựa màu. Sửa CSS/markup phải quan sát browser khi có môi trường; lint/typecheck không chứng minh hình thức.

URL dùng resolver/history của [routes.ts](../../frontend/src/routes.ts), không thêm phụ thuộc router theo giả định. Component riêng tư phải dọn state khi danh tính thay đổi; draft sessionStorage có khóa theo user/hội thoại nhưng vẫn tồn tại sau logout. Không mô tả token RAM như lưu trữ offline; không ghi secret hoặc nội dung riêng vào log/ảnh kiểm thử công khai.

## Dependency, cấu hình và giấy phép

- Thêm dependency phải sửa đúng workspace, cập nhật lock qua npm, xem vai trò runtime/dev và tương thích Node/Prisma RC. Version range ở manifest khác version đã khóa/cài; dùng lockfile khi tái hiện.
- Root có overrides dưới `@prisma/dev`; giữ phạm vi thay vì giả định toàn bộ cây đã sạch lỗ hổng. Audit cần chạy riêng và đọc kết quả theo ngày; tài liệu này không công bố kết quả audit mới.
- Backend package khai báo ISC; chưa thấy LICENSE gốc để suy ra toàn repository cùng giấy phép. Font Inter có [Inter-OFL.txt](../../frontend/public/fonts/Inter-OFL.txt); Noto Sans fallback có [OFL.txt](../../frontend/public/fonts/OFL.txt). Kiểm tra quyền trước phân phối asset/dependency ngoài phạm vi nội bộ.
- Thêm biến môi trường phải cập nhật validation, .env.example, nơi sử dụng, CI fixture nếu cần và bảng [11](11-cai-dat-va-cau-hinh.md). VITE_* được đưa vào client bundle; không dùng cho secret.

## Bảo trì bộ tài liệu

Mỗi tài liệu giữ ngày đối chiếu, nguồn và cách cập nhật. Viết source là hiện trạng; plan/spec là ý định; report cũ là bằng chứng có ngày. Khi đổi tên file, cập nhật links trong [mục lục](README.md), [truy vết](15-kiem-ke-va-truy-vet.md) và phụ lục. Không tăng ngày để ngụ ý tests chạy lại. Tám [plan](plans/README.md) mô tả cách thu thập từng miền; [báo cáo](verification/2026-12-05-documentation-review.md) ghi kết quả kiểm chứng tài liệu.

Nguồn: [AGENTS](../../AGENTS.md), config và hooks liên kết, [Turbo](../../turbo.json), ba manifest. Khi quy ước đổi, sửa config thực thi và đoạn mô tả tương ứng cùng một thay đổi; tách đề xuất chưa được chọn khỏi quy tắc đã có.
