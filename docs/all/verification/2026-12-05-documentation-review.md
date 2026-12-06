# Kiểm chứng bộ tài liệu MXH — 05/12/2026

## Phạm vi và đầu ra

Theo yêu cầu viết tài liệu toàn diện tại docs/all và dùng Superpowers lập 5–10 plan, đã thực hiện **8 plan**, chia 17 tài liệu chuyên đề, thêm tài liệu 00 về phạm vi/phương pháp, mục lục, 3 phụ lục và các báo cáo kiểm chứng. Mỗi plan có dàn ý, nguồn, trình tự đối chiếu riêng cho từng tài liệu, checklist thu thập/viết/kiểm chứng và tiêu chí hoàn tất.

Mốc source được đọc: checkout tại main, HEAD `bddfaf4`; ngày đối chiếu 05/12/2026, múi giờ Asia/Ho_Chi_Minh. Tài liệu mô tả nội dung checkout, gồm cả tài sản untracked có sẵn, không chứng minh hạ tầng hoặc tài khoản dịch vụ thực.

## Cách kiểm chứng

- Đọc AGENTS.md, docs 01–06, README gốc/hai workspace, design.md và các spec/plan/review lịch sử. Sau đó theo controller/DTO → service/repository/mapper → contract/migration → caller/hook/component → tests/scripts/config.
- Chuyên đề 06–09 được giao đọc/viết riêng và có [báo cáo API/realtime](api-realtime-review.md). Rà soát chéo đã đồng bộ mô tả preview notification, draft sessionStorage và TTL refresh giữa các tài liệu.
- [Kiểm tra cấu trúc](check-documentation.py) đọc Markdown trực tiếp, kể cả untracked; so liên kết tương đối, newline/whitespace/fences, số đầu ra và nguồn tương ứng. Script chỉ đọc source, không import ứng dụng hay kết nối dịch vụ.
- [Sinh tham chiếu](generate-reference.py) lấy bảng schema từ contract, scripts/deps từ 3 manifest và inventory từ rg. Đếm là bằng chứng độ phủ tĩnh; không thay review nội dung hoặc đo runtime.
- Cú pháp Prisma RC chỉ đối chiếu help của CLI đã cài cho `db migrate` và `migration plan` từ /tmp, tắt dotenv/telemetry; không chạy status/migrate/seed hoặc đọc config DB thực.

## Kết quả đối chiếu hợp đồng

| Hạng mục       | Kết quả / phạm vi                                                                          |
| -------------- | ------------------------------------------------------------------------------------------ |
| Tài liệu chính | 18 file 00–17, có ngày/nguồn/hướng dẫn cập nhật                                            |
| Kế hoạch       | 8 plan, 17 quy trình thu thập riêng theo tài liệu đầu ra                                   |
| HTTP           | 53/53 route trong 7 controller, khớp method/path/status/guard/rate; không gọi API thật     |
| Schema         | 14 model, 5 enum, 148 trường gồm scalar/relation; ràng buộc cấp model có trong phụ lục     |
| Migration      | 5 gói và 13 snapshot directory được kiểm kê; chưa inspect DB đang chạy                     |
| Công cụ        | 44 scripts, 54 mục dependency trực tiếp theo workspace/loại; version là manifest range     |
| Cấu hình       | 40 tên biến ứng dụng/test/seed được tìm trong source/public example và có tại 11           |
| Kiểm kê        | 276 file nguồn/config/test/migration/docs/asset ngoài docs/all, theo ignore/phạm vi đã ghi |

<!-- structural-results -->
Đạt sau lượt hoàn thiện plan 8: **39 file Markdown**, **1808 liên kết tương đối hợp lệ**, **0 lỗi cấu trúc/độ phủ**. Không có trailing whitespace hoặc code fence chưa đóng. Kiểm tra trực tiếp bao gồm file untracked. Lượt plan 8 không chạy Git diff check do bash-guard chặn lệnh Git; kết quả Git diff check từng ghi ở lượt plan 3 là bằng chứng lịch sử riêng. Kết quả máy đọc được lưu tại [check-results.json](check-results.json).
<!-- /structural-results -->

Lệnh tái kiểm tra từ repository root:

```sh
python3 docs/all/verification/generate-reference.py
python3 docs/all/verification/check-documentation.py
git diff --check -- docs/all
```

Git diff --check không đủ cho file untracked; kiểm tra trực tiếp bằng Python mới bao quát đầu ra mới. Đổi cấu trúc controller/Markdown có thể cần cập nhật parser; các phép so đang dùng hình thức source hiện có, không phải parser TypeScript tổng quát. Script kiểm target liên kết tồn tại, không kiểm nội dung đích hay anchor fragment; fences cân bằng, chưa render toàn bộ Mermaid.

## Phát hiện đã làm rõ

1. Phân biệt hiện trạng React/Vite/source SWC/Dockerfile với sơ đồ công nghệ hoặc runbook cũ.
2. Giữ nguồn quyền root, tombstone/lock/recheck và reply counter gồm row được giữ; ghi riêng seed đếm reply chưa xóa khác reconciler.
3. Nêu TTL session/cookie cứng 7 ngày, grace 20 giây không replay credentials, socket không có timer expiry chung và revoke/bus trong process.
4. Nêu notification che preview vẫn giữ bản ghi/count; dedup chưa có unique tuple; mã lỗi chung có thể lệch miền.
5. Phân biệt URL CDN public, các mức media verifier, draft text còn sau logout và image component state không persist; retry cùng key không fingerprint payload server.
6. Ghi dry-run media chỉ là candidates, retention/reconcile có nhánh catch không exitCode lỗi và chưa có scheduler/backup/CD provision.
7. Tách số test/report lịch sử khỏi kiểm chứng tài liệu hôm nay; chỉ kiểm tra source/links, không nâng thành bằng chứng runtime.

## Rà soát độc lập

[Reviewer độc lập](independent-review.md) đã đối chiếu 01–05, 10–17, ba phụ lục và kiểm tra chéo 06–09 với source. Hai nhận xét tài liệu đã được sửa và reviewer đọc lại: một câu về unread notification ở04, một liên kết dẫn tới khác biệt giới hạn tên hiển thị ở02/16. Không còn finding mở trong phạm vi review; đây là review tĩnh có giới hạn, không phải kiểm toán đầy đủ mã nguồn hoặc nghiệm thu runtime.

## Giới hạn và thay đổi workspace

Lượt thực hiện lại **plan 1** theo yêu cầu ngày 05/12/2026 đã cập nhật tài liệu [01](../01-tong-quan-va-yeu-cau.md), [02](../02-huong-dan-su-dung.md) và các giới hạn liên quan tại [16](../16-gioi-han-va-huong-phat-trien.md). Bổ sung ma trận FR/use case/tác nhân/nguồn, bảng quyền root, 10 tiêu chí nghiệm thu và hướng dẫn chi tiết theo nhãn UI. Đã sửa khẳng định sai về mở danh sách người thích từ số lượt thích, nêu phạm vi lọc media và bộ chọn quyền reply. Xem [báo cáo plan 1](2026-12-05-plan-01-review.md) cho bằng chứng kiểm tra tĩnh; phần rà soát độc lập ở trên thuộc lượt biên soạn trước, không phải review độc lập của lần cập nhật này.

Lượt hoàn thiện **plan 2** theo yêu cầu ngày 05/12/2026 đã đối chiếu lại và mở rộng [03](../03-kien-truc-va-luong-du-lieu.md), [04](../04-backend-va-nghiep-vu.md), đồng bộ các giới hạn liên quan ở [16](../16-gioi-han-va-huong-phat-trien.md). Bổ sung graph module/imports/exports, topology/runtime, vòng đời HTTP và auth/post/chat/media; đối chiếu 23 public method PostsService và 19 public method UsersService với repository/projection. Sửa mô tả throttle tự chọn tầng theo path, room phiên riêng và mức verifier media; làm rõ transaction, lỗi sau commit, quyền root, counter/pagination và HTTP idempotency. Xem [báo cáo plan 2](2026-12-05-plan-02-review.md). Rà soát độc lập ở trên thuộc lượt trước, không phải review độc lập cho lần cập nhật plan 2.

Lượt thực hiện **plan 3** theo yêu cầu ngày 05/12/2026 đã đối chiếu [05](../05-co-so-du-lieu.md) với contract schema, migration/ops/snapshot và source seed/retention/reconcile/media cleanup; sinh lại ba phụ lục tham chiếu. Xác nhận tĩnh 14 model, 5 enum, 148 trường, 5 gói migration và 13 snapshot directory; giữ rõ khác biệt reply counter seed/reconciler và trạng thái tham chiếu migration so với database live. Kiểm tra cấu trúc sau cập nhật đạt 37 file Markdown, 1696 liên kết hợp lệ, không lỗi. Xem [báo cáo plan 3](2026-12-05-plan-03-review.md). Không chạy ứng dụng, seed, purge, reconcile, migration hoặc test ứng dụng.

Lượt thực hiện **plan 8** đã đối chiếu lại và cập nhật cả năm tài liệu 12, 14–17, sinh lại ba phụ lục tham chiếu. Sửa mô tả seed thuộc default tests; bổ sung browser inbox độc lập, môi trường và side effects của suite; nêu khác biệt config/quy ước cũ, giới hạn checker/kiểm kê và nguồn quyết định lịch sử. Xem [báo cáo plan 8](2026-12-05-plan-08-review.md) cho checklist, bằng chứng và các quyết định thực thi. Đây là tự review mới, không phải review độc lập; Git status và phép so inventory độc lập bị bash-guard chặn, không có kiểm chứng Git diff cho lượt này. Whitespace được checker kiểm trực tiếp.

Không chạy format/lint/build/test ứng dụng, DB integration, browser/appearance/live, container, SMTP hoặc Cloudinary trong lượt biên soạn. Không đo performance/coverage, không pentest/audit dependency và không kiểm schema DB thực. Báo cáo test 01/12/2026 chỉ được trích đúng ngày và giới hạn tại [12](../12-kiem-thu-va-chat-luong.md).

Không đọc .env thật hoặc đưa secret vào tài liệu; public fixture/demo được nhận diện theo nguồn. Không sửa mã ứng dụng hay tài liệu gốc; chỉ tạo/cập nhật docs/all. Giữ nguyên tài sản untracked có sẵn docs/06 và reports. Không commit, push, merge hoặc publish.

Lượt thực hiện **plan 6** đã mở rộng [10](../10-frontend-va-giao-dien.md) với route/caller map, vòng đời request/session/socket, invalidation, mutation/storage và cascade/breakpoint; đồng bộ giới hạn tại [16](../16-gioi-han-va-huong-phat-trien.md). Làm rõ backoff recovery không có trần số lần thử, so sánh toàn bộ metadata khi giữ message intent và phạm vi fixture appearance. Xem [báo cáo plan 6](2026-12-05-plan-06-review.md) cho kiểm chứng trực tiếp và quyết định thực hiện; lượt này tự rà soát, không có reviewer độc lập mới. Bash guard chặn `git status` và `git diff --check -- docs/all`; kiểm tra Python đọc trực tiếp Markdown vẫn chạy được. Không chạy test ứng dụng hoặc dịch vụ thật.

Khi cập nhật source, chạy lại đối chiếu theo [plans](../plans/README.md), [ma trận truy vết](../15-kiem-ke-va-truy-vet.md), sửa tài liệu sở hữu rồi kiểm cấu trúc. Bằng chứng runtime mới phải có lệnh/môi trường/ngày và số pass/fail/skip riêng.
