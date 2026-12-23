#!/usr/bin/env python3
"""Build documentation appendices from local public source; no service connection."""
import json
import re
import subprocess
from collections import Counter
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'docs/all/reference'
OUT.mkdir(parents=True, exist_ok=True)
def md(v):
    return str(v).replace('|', r'\|').replace('\n', ' ')
def link(p):
    return f'[{p}](../../../{p})'
def save(name, lines):
    (OUT/name).write_text('\n'.join(lines).replace('§',chr(96)))
schema = (ROOT/'backend/src/prisma/contract.prisma').read_text()
blocks = re.findall(r'^(model|enum)\s+(\w+)\s*\{(.*?)^\}', schema, re.M|re.S)
models = {n for k,n,_ in blocks if k=='model'}
enums = {n for k,n,_ in blocks if k=='enum'}
hints = {
 'id':'Định danh; CUID2 khi có default tương ứng.', 'email':'Email.', 'username':'Tên định danh tài khoản.',
 'displayName':'Tên hiển thị.', 'passwordHash':'Hash mật khẩu; không trả trong profile.', 'bio':'Giới thiệu.',
 'avatarUrl':'URL avatar.', 'avatarPublicId':'Public ID avatar.', 'bannerUrl':'URL ảnh bìa.', 'bannerPublicId':'Public ID ảnh bìa.',
 'isActive':'Tài khoản hoạt động.', 'isEmailVerified':'Đã xác minh email.', 'createdAt':'Thời điểm tạo.',
 'updatedAt':'Thời điểm cập nhật do temporal quản lý.', 'userId':'Khóa người dùng.', 'tokenHash':'SHA-256 refresh token.',
 'userAgent':'Thiết bị/trình duyệt.', 'ipAddress':'IP đăng nhập.', 'isRevoked':'Phiên đã thu hồi.', 'expiresAt':'Thời điểm hết hạn.',
 'codeHash':'SHA-256 mã OTP.', 'attempts':'Số lượt xác minh đã claim.', 'followerId':'Người theo dõi.', 'followingId':'Người được theo dõi.',
 'authorId':'Tác giả bài.', 'content':'Nội dung bài; nullable cho repost/tombstone.', 'visibility':'Quyền xem; reply theo root.',
 'parentId':'Bài cha trực tiếp.', 'rootId':'Gốc thread.', 'repostOfId':'Nguồn repost.', 'quotedPostId':'Bài được trích dẫn.',
 'isDeleted':'Tombstone bài.', 'editedAt':'Thời điểm sửa, nullable.', 'likeCount':'Counter thích.',
 'replyCount':'Counter reply trực tiếp gồm tombstone còn giữ.', 'repostCount':'Counter repost.', 'quoteCount':'Counter quote.',
 'bookmarkCount':'Counter bookmark.', 'postId':'Khóa bài.', 'publicId':'ID asset Cloudinary; xem unique/id tại model.',
 'url':'URL asset.', 'width':'Chiều rộng.', 'height':'Chiều cao.', 'duration':'Thời lượng giây.', 'order':'Thứ tự media.',
 'recipientId':'Người nhận thông báo.', 'actorId':'Người gây tương tác.', 'isRead':'Thông báo đã đọc.',
 'directKey':'Khóa duy nhất của cặp direct do service tạo.', 'conversationId':'Khóa hội thoại.',
 'lastReadAt':'Mốc đọc thành viên; null khi chưa đọc.', 'joinedAt':'Thời điểm tham gia.', 'senderId':'Người gửi.',
 'clientMessageId':'ID retry client; unique cùng senderId.', 'body':'Nội dung tin; rỗng khi chỉ có ảnh.',
 'deletedAt':'Trường schema; chưa có API thu hồi tin.', 'messageId':'Khóa tin nhắn.', 'format':'Định dạng ảnh từ cloud.',
 'bytes':'Dung lượng byte.', 'status':'Trạng thái reservation; String default PENDING.',
}
lines=['# Tham chiếu schema đầy đủ','','Sinh từ [contract.prisma](../../../backend/src/prisma/contract.prisma) ngày **05/12/2026**. Các khai báo là source contract, chưa xác minh schema database đang chạy. Xem [05](../05-co-so-du-lieu.md) cho ERD, vòng đời và migration.','',
'Quy ước: §?§ nullable, §[]§ quan hệ nhiều; §@id§/§@@id§ khóa chính, §@unique§/§@@unique§ duy nhất, §@@index§ chỉ mục. Trường quan hệ là API contract; scalar FK ở trường Id tương ứng. §temporal.updatedAt()§ khác default DateTime thường. Giới hạn DTO/service không tự trở thành constraint DB.','',
f'Có **{len(models)} model**, **{len(enums)} enum**. Bảng vật lý dùng lowerCamelCase theo migration, không dùng tên PascalCase model làm tên SQL.','']
field_count=0
for kind,name,body in blocks:
 lines += [f'## {name}','']
 if kind=='enum':
  values=[s.strip() for s in body.splitlines() if s.strip() and not s.strip().startswith('//')]
  lines += ['Giá trị: '+', '.join(f'§{v}§' for v in values)+'.','']
  continue
 lines += ['| Trường | Kiểu contract | Thuộc tính nguyên văn | Ý nghĩa |','| --- | --- | --- | --- |']
 constraints=[]
 for raw in body.splitlines():
  decl,_,comment=raw.partition('//')
  decl=decl.strip()
  if not decl: continue
  if decl.startswith('@@'):
   constraints.append((decl,comment.strip())); continue
  match=re.match(r'(\w+)\s+(\S+)\s*(.*)',decl)
  if not match: raise ValueError(raw)
  field,ftype,attrs=match.groups(); field_count+=1
  base=ftype.rstrip('?[]')
  note='Quan hệ với '+base+'.' if base in models else hints.get(field,'')
  if field=='type': note='Loại theo enum '+base+'.' if base in enums else 'Loại OTP do service quy ước; String, không phải enum DB.'
  if comment.strip() and comment.strip() not in note: note+=' Ghi chú source: '+comment.strip()
  attr_cell='§'+md(attrs)+'§' if attrs else '—'
  lines.append(f'| §{field}§ | §{ftype}§ | {attr_cell} | {md(note)} |')
 lines += ['','**Ràng buộc/chỉ mục cấp model:**','']
 for decl,comment in constraints: lines.append(f'- §{decl}§'+(': '+comment if comment else '')+'.')
 if not constraints: lines.append('Không có §@@...§; xem §@id§/§@unique§ ở trường.')
 lines.append('')
lines += ['## Phân biệt contract và nghiệp vụ','',
'- §OtpVerification.type§ và §MessageMediaDeletion.status§ là String; chỉ năm enum trên là enum contract.',
'- §senderId + clientMessageId§ unique chặn message trùng. Service kiểm hội thoại; cùng hội thoại trả bản cũ, không so fingerprint payload mới.',
'- DIRECT không đặt maximum 2 participants trong DB; service tạo cặp thành viên.',
'- §Message.editedAt/deletedAt§ chưa đồng nghĩa có API sửa/thu hồi tin.',
'- FK SetNull của thread không thay thuật toán tombstone; service giữ root/ancestor còn reference.',
'- PostMedia có index postId/order, khác unique messageId/order của MessageMedia.','',
f'Tổng **{field_count} khai báo trường** (scalar và quan hệ). Khi schema đổi, sinh lại bảng rồi đọc migration/DTO/service để cập nhật ý nghĩa. Không sửa bản sinh thay source.','']
save('schema.md',lines)
lines=['# Tham chiếu scripts và dependencies','','Sinh từ ba manifest trong checkout. Giữ nguyên lệnh và version/range khai báo, không đồng nghĩa phiên bản đã cài hoặc đã audit. [package-lock.json](../../../package-lock.json) khóa cây npm. Đọc [11](../11-cai-dat-va-cau-hinh.md), [12](../12-kiem-thu-va-chat-luong.md), [13](../13-trien-khai-va-van-hanh.md) trước lệnh có tác dụng dữ liệu.','']
script_count=dep_count=0
for rel in ('package.json','backend/package.json','frontend/package.json'):
 data=json.loads((ROOT/rel).read_text())
 lines += [f'## {rel}','',f'Nguồn: {link(rel)}. Name §{data["name"]}§, version §{data["version"]}§; type §{data.get("type","không khai báo")}§, private §{data.get("private","không khai báo")}§.','','### Scripts','','| Tên | Lệnh nguyên văn |','| --- | --- |']
 for name,cmd in data.get('scripts',{}).items():
  lines.append(f'| §{name}§ | §{md(cmd)}§ |'); script_count+=1
 for key in ('dependencies','devDependencies'):
  deps=data.get(key,{})
  if not deps: continue
  lines += ['',f'### {key}','','| Package | Version/range khai báo |','| --- | --- |']
  for name,version in deps.items():
   lines.append(f'| §{name}§ | §{md(version)}§ |'); dep_count+=1
 lines.append('')
 for key in ('engines','packageManager','workspaces','allowScripts','overrides','license'):
  if key in data: lines += [f'**{key}:**','','§§§json',json.dumps(data[key],ensure_ascii=False,indent=2),'§§§','']
lines += ['## Cách dùng và cập nhật','',
'- Scripts gốc chạy tại root; chọn workspace bằng -w backend/frontend. Tham số script sau --. Backend start chạy TypeScript qua SWC.',
'- Purge retention, reconcile, seed và purge media --apply ghi dữ liệu; đọc runbook trước. Backend build emit contract, không tạo dist JavaScript.',
'- SWC ở devDependencies nhưng source runtime cần nó; không tự cắt devDependencies trong image.',
'- Overrides chỉ có phạm vi hiển thị, không phải bằng chứng audit. Backend khai báo ISC, chưa suy ra giấy phép chung.','',
f'Tổng **{script_count} scripts**, **{dep_count} mục dependency trực tiếp** (theo workspace/loại; có thể trùng tên). Khi manifest đổi, sinh lại bảng và so với CI/Docker/README.','']
save('tooling.md',lines)
result=subprocess.run(['rg','--files','--hidden','-g','!node_modules','-g','!.git','-g','!**/dist/**','-g','!**/.turbo/**','-g','!docs/all/**'],cwd=ROOT,check=True,capture_output=True,text=True)
files=[]
for rel in result.stdout.splitlines():
 p=Path(rel)
 if p.name.startswith('.env') and p.name!='.env.example': continue
 if set(p.parts)&{'.worktrees','.codex','.agents','.superpowers','.claude','.prowl','.hallmark'}: continue
 files.append(rel)
files.sort()
def role(rel):
 if rel=='tools/check-architecture.mjs': return 'Kiểm tra chiều import và vòng phụ thuộc','14'
 if rel.startswith('backend/migrations/snapshots/'): return 'Snapshot contract sinh, lưu lịch sử schema','05'
 if rel.startswith('backend/migrations/app/refs/'): return 'Ref lưu trong checkout; không chứng minh DB đang chạy','05'
 if rel.startswith('backend/migrations/'): return 'Migration/ops/metadata thay schema','05'
 if rel.startswith('backend/e2e/'): return 'HTTP black-box trên backend test đang chạy','12'
 if rel.startswith('backend/src/'):
  if rel.endswith(('.test.ts','.integration.ts','.fixtures.ts')): return 'Kiểm thử backend; xem điều kiện suite','12'
  if '/testing/' in rel: return 'Hạ tầng stub/ORM fixture','12'
  if '/prisma/contract.' in rel: return 'Contract nguồn hoặc artifact sinh','05'
  if '/scripts/' in rel: return 'Seed/bảo trì dữ liệu/dataset','13'
  if any(s in rel for s in ('/auth/','/guards/','/idempotency/')): return 'Xác thực/guard/idempotency/DTO','07'
  if any(s in rel for s in ('/messaging/','/media/')): return 'Nhắn tin/media/DTO/module','09'
  if any(s in rel for s in ('/gateway/','/events/','/notifications/')): return 'Realtime/event/thông báo/DTO','08'
  if any(s in rel for s in ('/posts/','/users/')): return 'Nghiệp vụ/truy vấn/DTO bài hoặc user','04'
  if '/mail/' in rel: return 'Email OTP','07'
  if '/prisma/' in rel: return 'Kết nối/cung cấp ORM','05'
  return 'Bootstrap/module/config/common backend','03'
 if rel.startswith('frontend/checks/'): return 'Kiểm thử/harness frontend/browser/live','12'
 if rel.startswith('frontend/src/'): return 'UI/model/hook/client/state/style','10'
 if rel.startswith('frontend/public/'): return 'Asset/font/giấy phép; không chép binary','10'
 if rel.startswith('docs/superpowers/'): return 'Spec/plan/review lịch sử, không phải kiểm thử hôm nay','17'
 if rel.startswith('docs/'): return 'Tài liệu gốc, bối cảnh cần đối chiếu source','17'
 if rel.startswith('reports/'): return 'Báo cáo Word có sẵn; chỉ kiểm kê, chưa đọc nội dung','15'
 if 'lock' in Path(rel).name: return 'Khóa dependency; không sao chép toàn bộ','14'
 if rel.startswith(('.husky/','.github/')) or Path(rel).name in {'biome.json','commitlint.config.mjs','.lintstagedrc.json','turbo.json'}: return 'CI/hook/quy ước phát triển','14'
 if rel=='design.md': return 'Ý đồ thiết kế UI/tokens','10'
 if Path(rel).name=='Dockerfile' or rel=='.dockerignore': return 'Build/runtime container backend','13'
 return 'Manifest/cấu hình/hướng dẫn dự án','11'
owners={p.name[:2]:p.name for p in (ROOT/'docs/all').glob('[0-9][0-9]-*.md')}
counts=Counter(rel.split('/')[0] if '/' in rel else '(gốc)' for rel in files)
lines=['# Kiểm kê file trong repository','','Kiểm kê đường dẫn trong checkout; mỗi dòng có vai trò và tài liệu sở hữu. Dùng rg --files --hidden, tôn trọng ignore; bỏ .git/node_modules/dist/cache/worktree/tool scratch và .env thật. Không đọc báo cáo Word hoặc font binary để suy ra thông tin.','',
'Bộ docs/all có [mục lục](../README.md), [plans](../plans/README.md) và [báo cáo](../verification/2026-12-05-documentation-review.md); không đưa các đầu ra này vào kiểm kê nguồn để tránh vòng lặp khi sinh lại.','',
f'Tổng **{len(files)} file nguồn/tài sản**. Bao gồm untracked có sẵn; không khẳng định mọi file đã commit.','','| Nhóm | Số file |','| --- | --- |']
for key,count in sorted(counts.items()): lines.append(f'| {key} | {count} |')
for group in sorted(counts):
 lines += ['',f'## {group}','','| File | Vai trò | Tài liệu sở hữu |','| --- | --- | --- |']
 for rel in files:
  if (rel.split('/')[0] if '/' in rel else '(gốc)')!=group: continue
  desc,owner=role(rel)
  lines.append(f'| {link(rel)} | {desc} | [{owner}](../{owners[owner]}) |')
lines += ['','## Cập nhật','','Sinh lại khi thêm/xóa/đổi tên file. Vai trò nhóm theo vị trí/tên; đọc source khi file đổi trách nhiệm, không dùng phân loại tự động thay review. Không mở .env thật để hoàn thiện kiểm kê. [15](../15-kiem-ke-va-truy-vet.md) ánh xạ tính năng, hợp đồng và kiểm thử.','']
save('files.md',lines)
print(json.dumps({'models':len(models),'enums':len(enums),'fields':field_count,'scripts':script_count,'dependency_entries':dep_count,'inventory_files':len(files),'groups':dict(counts)},ensure_ascii=False))
