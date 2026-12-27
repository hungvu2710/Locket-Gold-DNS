# Locket-Gold-DNS

Shadowrocket Module (`universal_unlock.sgmodule`) hỗ trợ xóa ETag, tự động học mapping `product_id -> entitlements` từ `/v1/product_entitlement_mapping` và chèn gói VIP/Gold cho các app iOS sử dụng RevenueCat (mặc định có sẵn fallback cho **Locket Gold**).

## Cài đặt trên Shadowrocket (iOS)

1. Mở **Shadowrocket** -> **Config** / **Modules** -> chọn **Add Module** và dán link:
   ```text
   https://raw.githubusercontent.com/hungvu2710/Locket-Gold-DNS/main/universal_unlock.sgmodule
   ```
2. Vào **Settings -> HTTPS Decryption**, bật **HTTPS Decryption**, tạo và cài đặt chứng chỉ CA.
3. Trên iPhone, vào **Settings -> General -> About -> Certificate Trust Settings** và bật tin cậy đầy đủ cho chứng chỉ Shadowrocket.
4. Bật VPN Shadowrocket, đóng hẳn app mục tiêu (ví dụ Locket) rồi mở lại.

## Cấu trúc file

- `universal_unlock.sgmodule`: Cấu hình `[MITM]` và 3 `[Script]` trên `api.revenuecat.com`.
- `rc_header.js`: Xóa `X-RevenueCat-ETag`, `If-None-Match`, `If-Modified-Since` để tránh phản hồi `304 Not Modified`.
- `rc_unlock.js`: Tự động lưu mapping từ `/v1/product_entitlement_mapping` theo `User-Agent` và chèn `subscriptions` + `entitlements` vào `/v1/subscribers` và `/v1/receipts`.
