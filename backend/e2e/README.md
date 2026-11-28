# Backend black-box contract tests

Các test trong thư mục này không import `backend/src` và không biết cách NestJS, service,
repository hay ORM được cài đặt. Chúng chỉ gọi API công khai của một backend đang chạy.

## Cấu hình

```bash
export E2E_BASE_URL=http://localhost:5000/api/v1
export E2E_EMAIL=test-user@example.com
export E2E_PASSWORD='test-password'
export E2E_SECONDARY_EMAIL=second-user@example.com
export E2E_SECONDARY_PASSWORD='test-password'
```

Có thể dùng token/cookie đã cấp sẵn thay cho email/password:

```bash
export E2E_ACCESS_TOKEN='...'
export E2E_REFRESH_COOKIE='refreshToken=...'
export E2E_SECONDARY_ACCESS_TOKEN='...'
```

Backend và tài khoản phải thuộc môi trường test riêng. Test có thể tạo post, reply,
like/bookmark/repost và message để kiểm tra contract; không chạy trên production.

## Chạy

```bash
cd backend
node --import @swc-node/register/esm-register --test e2e/backend.contract.test.ts
```

Nếu thiếu `E2E_BASE_URL` hoặc credentials, test tương ứng sẽ được skip thay vì tự
kết nối vào database hoặc import implementation nội bộ.
