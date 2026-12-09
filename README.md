# Báo cáo Session 7: Swagger và kiểm thử NestJS

Project `swagger-upload-pagination` thực hành tài liệu API, unit test, E2E test, GitHub Actions, Testcontainers và mutation testing.

## Cài đặt và chạy

```bash
npm install
npm run start:dev
```

Mở Swagger UI tại `http://localhost:3000/api`.

## Bài 1: Swagger cho phân trang và upload

`@ApiQuery` mô tả tham số `page` và `limit` của `GET /demo/products`. `@ApiConsumes` và `@ApiBody` mô tả file dạng multipart cho `POST /demo/upload`, giúp chọn file trong Swagger UI. API upload chỉ trả thông tin file, chưa lưu file vào ổ đĩa.

![Swagger upload file](img/Screenshot%202026-12-08%20%28bai-1%29.png)

## Bài 2: Unit test trường hợp ngoại lệ

Test của `UsersService.create()` mock repository trả lỗi trùng email PostgreSQL `23505`, sau đó kiểm tra service ném `ConflictException`.

```bash
npm test -- src/users/users.service.spec.ts
```

![Unit test ngoại lệ](img/2Screenshot%202026-12-08%20%28bai-2%29.png)

## Bài 3: E2E test kết hợp JWT

Test gọi `POST /auth/login` lấy access token, sau đó gắn Bearer Token vào `GET /users/profile`. Một test khác kiểm tra truy cập không có token bị từ chối.

```bash
npm run test:e2e -- test/users.e2e-spec.ts
```

![E2E test authentication](img/2Screenshot%202026-12-08%20%28bai-3%29.png)

## Bài 4: GitHub Actions

Workflow `.github/workflows/ci.yml` cài thư viện và chạy unit test khi push lên `main` hoặc mở pull request vào `main`. Ảnh ghi nhận workflow của commit trước chạy thành công.

![GitHub Actions thành công](img/2Screenshot%202026-12-08%20%28bai-4%29.png)

Workflow hiện chỉ chạy `npm run test`, không bao gồm E2E hoặc mutation test.

## Bài 5: E2E test với Testcontainers

File `test/users-db.e2e-spec.ts` tạo container PostgreSQL trong `beforeAll`, kết nối NestJS qua repository dùng database thật và đóng các tài nguyên trong `afterAll`. Controller và repository được thiết lập riêng cho test; ứng dụng chính vẫn dùng repository giả lập.

```bash
npm run test:e2e -- test/users-db.e2e-spec.ts
```

Cần Docker Engine hoạt động. Lần kiểm tra được chia sẻ trước đó chưa chạy thành công do Docker/WSL chưa sẵn sàng; chưa có ảnh PASS cho bài này. Cần chạy lại sau khi Docker hoạt động và bổ sung ảnh kết quả.

## Bài 6: Mutation testing với Stryker

Stryker sử dụng Vitest và tạo mutation trên `src/users/users.service.ts`:

```bash
npx stryker run
```

Ảnh kết quả ghi nhận mutation score **52,38%**, với **11 killed** và **10 survived**. Các mutation còn sống là gợi ý để xem xét bổ sung test; không phải mọi mutation sống đều chắc chắn có ý nghĩa về hành vi.

![Kết quả mutation testing](img/2Screenshot%202026-12-08%20%28bai-6%29.png)

Sau khi chạy, báo cáo HTML có thể mở tại `reports/mutation/mutation.html` trên máy.
