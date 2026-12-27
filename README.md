# Locket-Gold-DNS

Shadowrocket Module (`universal_unlock.sgmodule`) mở khóa đầy đủ tính năng **Locket Gold** (hỗ trợ cả các quyền lợi bản mới/US) và tự động học mapping `product_id -> entitlements` cho các ứng dụng iOS sử dụng **RevenueCat** (không cần Jailbreak, không cần nhập mật khẩu Apple ID hay tài khoản Locket).

---

## Tính năng nổi bật

### 1. Mở khóa Locket Gold (iOS)
- **Huy hiệu & Entitlement Gold:** Mở khóa `Gold` / `gold` trên RevenueCat (`locket_1600_1y`, `locket_3600_1y`, `locket_399_1m`) và tự động bật `badge: "gold"`, `gold_badge_enabled`, `gold_entitled` trên `api.locketcamera.com/fetchUser*`.
- **Quay video dài & chất lượng cao:** Quay và gửi video 15s–30s, mở khóa tùy chọn chất lượng ảnh/video cao hơn.
- **Đăng ảnh / video từ thư viện:** Upload trực tiếp ảnh và video có sẵn trong Camera Roll.
- **Đăng bài riêng tư & Music Caption:** Chọn chính xác người nhận cho từng bài đăng, kèm chú thích dài và nhạc.
- **Xem ai đã xem & Bạn bè không giới hạn:** Hiển thị danh sách bạn bè đã xem bài đăng, mở rộng giới hạn kết bạn.
- **PhotoBooth & Tùy chỉnh giao diện:** Mở khóa PhotoBooth, đổi biểu tượng ứng dụng (App Icon) và khung Widget tùy chỉnh.
- **Không quảng cáo:** Loại bỏ quảng cáo hiển thị trong dòng lịch sử (History Ads).

### 2. Tự động học đa ứng dụng (Universal RevenueCat Unlock)
- Tự động đọc endpoint `/v1/product_entitlement_mapping` theo `User-Agent` của từng app và lưu vào `$persistentStore`.
- Tự động chèn `subscriptions` + `entitlements` (hạn `2099-12-31T23:59:59Z`) khi app gọi `/v1/subscribers` hoặc `/v1/receipts`.
- Tích hợp sẵn fallback cho **Locket Gold** và **Photomath Plus**.

> **Lưu ý về Referral & Giới hạn kỹ thuật:**
> - Chương trình **Link Referral** chỉ mở ở một số thị trường chọn lọc khi có chiến dịch (hiện `VN` báo `campaign_required`, `US`/`SG`/`JP`/`GB`/`BR` trả `403`); riêng Mỹ (`US`) dùng luồng Referral qua **SĐT Mỹ (`+1`)**.
> - Các tính năng xử lý/xác thực hợp đồng hoàn toàn phía server riêng của app khác (như AI server-side của Meitu/Wink, Spotify, YouTube) không mở khóa được chỉ bằng rewrite client.

---

## Hướng dẫn cài đặt trên iPhone (Shadowrocket)

1. **Thêm Module vào Shadowrocket:**
   - Mở **Shadowrocket** -> tab **Config** (hoặc **Modules**) -> bấm **+** (**Add Module**).
   - Dán đường dẫn raw sau:
     ```text
     https://raw.githubusercontent.com/hungvu2710/Locket-Gold-DNS/main/universal_unlock.sgmodule
     ```
2. **Bật HTTPS Decryption & Tạo chứng chỉ CA:**
   - Vào **Settings -> HTTPS Decryption** -> bật **ON**.
   - Chọn **Generate New CA Certificate** -> **Install Certificate** và cài đặt hồ sơ trong Cài đặt iPhone.
3. **Tin cậy chứng chỉ (Bắt buộc):**
   - Mở **Cài đặt (Settings) -> Cài đặt chung (General) -> Giới thiệu (About) -> Cài đặt tin cậy chứng nhận (Certificate Trust Settings)**.
   - Bật công tắc tin cậy đầy đủ cho chứng chỉ **Shadowrocket**.
4. **Kích hoạt & Làm mới cache:**
   - Bật VPN trong Shadowrocket, đóng hẳn Locket (hoặc xóa app cài lại từ App Store nếu cần làm mới cache) rồi mở lại.

---

## Cấu trúc dự án

- `universal_unlock.sgmodule`: Cấu hình `[MITM]` (`api.revenuecat.com`, `api.locketcamera.com`) và 4 rule `[Script]`.
- `Locket_US_Gold.conf`: Full Config Shadowrocket định tuyến riêng các domain Locket/RevenueCat/RemoteConfig qua Proxy US (các mạng còn lại đi `DIRECT`) kèm sẵn `[Script]` + `[MITM]` mở khóa Gold.
- `rc_header.js`: Xóa `X-RevenueCat-ETag`, `If-None-Match`, `If-Modified-Since` để ép server trả full JSON body (`200 OK`).
- `rc_unlock.js`: Tự động học mapping từ `/v1/product_entitlement_mapping`, chèn `subscriptions` + `entitlements` cho RevenueCat và bật `badge: "gold"` / `gold_badge_enabled` trên `api.locketcamera.com`.
