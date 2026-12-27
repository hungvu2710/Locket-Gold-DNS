# Locket-Gold-DNS

Shadowrocket Module (`universal_unlock.sgmodule`) mở khóa đầy đủ tính năng **Locket Gold** và tự động học mapping `product_id -> entitlements` cho các ứng dụng iOS sử dụng **RevenueCat** (không cần Jailbreak, không cần nhập mật khẩu Apple ID hay tài khoản Locket).

---

## Tính năng nổi bật

### 1. Mở khóa Locket Gold (iOS)
- **Quay video dài hơn:** Quay và gửi video từ 15s–30s bằng cách nhấn giữ nút chụp.
- **Đăng ảnh / video từ thư viện:** Upload trực tiếp ảnh và video có sẵn trong Camera Roll.
- **Đăng bài riêng tư:** Chọn chính xác người nhận cho từng khoảnh khắc.
- **Xem ai đã xem:** Hiển thị danh sách bạn bè đã xem ảnh/video của bạn.
- **Bạn bè không giới hạn & Caption dài:** Mở rộng giới hạn bạn bè và độ dài chú thích.
- **PhotoBooth, Huy hiệu Gold & Tùy chỉnh giao diện:** Mở khóa huy hiệu `Gold`, đổi biểu tượng ứng dụng (App Icon) và khung Widget tùy chỉnh.
- **Không quảng cáo:** Loại bỏ toàn bộ quảng cáo hiển thị trong luồng sử dụng.

### 2. Tự động học đa ứng dụng (Universal RevenueCat Unlock)
- Tự động đọc endpoint `/v1/product_entitlement_mapping` theo `User-Agent` của từng app và lưu vào `$persistentStore`.
- Tự động chèn `subscriptions` + `entitlements` (hạn `2099-12-31T23:59:59Z`) khi app gọi `/v1/subscribers` hoặc `/v1/receipts`.
- Tích hợp sẵn fallback cho **Locket Gold** (`Gold` / `locket_1600_1y`) và **Photomath Plus** (`plus`).
- Có nhánh hỗ trợ bật cờ `gold_badge_enabled` / `gold_entitled` cho các endpoint tương thích trên `api.locketcamera.com`.

> **Lưu ý giới hạn kỹ thuật:** Các tính năng xử lý phía server hoặc các ứng dụng kiểm tra chữ ký/hợp đồng trực tiếp trên backend riêng (như các tính năng AI server-side của Meitu/Wink, Spotify, YouTube) sẽ không mở khóa được chỉ bằng rewrite JSON phía client.

---

## Hướng dẫn cài đặt trên iPhone (Shadowrocket)

1. **Thêm Module vào Shadowrocket:**
   - Mở **Shadowrocket** -> chọn tab **Config** (hoặc **Modules**) -> bấm **+** (**Add Module**).
   - Dán đường dẫn raw sau:
     ```text
     https://raw.githubusercontent.com/hungvu2710/Locket-Gold-DNS/main/universal_unlock.sgmodule
     ```
2. **Bật HTTPS Decryption & Tạo chứng chỉ CA:**
   - Vào **Settings -> HTTPS Decryption** -> bật **ON**.
   - Chọn **Generate New CA Certificate** -> **Install Certificate** và làm theo hướng dẫn cài hồ sơ cấu hình trong Cài đặt iPhone.
3. **Tin cậy chứng chỉ (Bắt buộc):**
   - Mở **Cài đặt (Settings) -> Cài đặt chung (General) -> Giới thiệu (About) -> Cài đặt tin cậy chứng nhận (Certificate Trust Settings)**.
   - Gạt bật công tắc tin cậy đầy đủ cho chứng chỉ **Shadowrocket**.
4. **Kích hoạt & Làm mới cache ứng dụng:**
   - Bật VPN trong Shadowrocket.
   - Nếu trước đó đã mở Locket mà chưa bật Shadowrocket, hãy **đóng hẳn app** (hoặc gỡ app cài lại từ App Store rồi đăng nhập lại) để app gọi lại API `/product_entitlement_mapping` và `/subscribers`.

---

## Xử lý sự cố thường gặp

- **Đã cài module nhưng chưa lên Gold:** Kiểm tra lại xem **Certificate Trust Settings** đã bật xanh cho chứng chỉ Shadowrocket chưa, và mục **HTTPS Decryption** có đang bật không.
- **Traffic trả về `304 Not Modified`:** Tắt hẳn Locket rồi mở lại sau khi VPN Shadowrocket đang chạy để script `rc_header.js` xóa header `X-RevenueCat-ETag` trước khi gửi request.
- **App báo lỗi kết nối SSL:** Ứng dụng mục tiêu có thể đang bật SSL Pinning ở phiên bản mới nhất.

---

## Cấu trúc dự án

- `universal_unlock.sgmodule`: Cấu hình `[MITM]` (`api.revenuecat.com`, `api.locketcamera.com`) và 4 rule `[Script]`.
- `rc_header.js`: Xóa `X-RevenueCat-ETag`, `If-None-Match`, `If-Modified-Since` để ép server trả full JSON body (`200 OK`).
- `rc_unlock.js`: Tự động học mapping từ `/v1/product_entitlement_mapping`, chèn `subscriptions` + `entitlements` cho RevenueCat và bật cờ `gold_badge_enabled` / `gold_entitled` trên `api.locketcamera.com`.
