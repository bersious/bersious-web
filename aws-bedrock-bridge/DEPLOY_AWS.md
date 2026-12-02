# Nối Momon với AWS Bedrock (Lambda + Function URL)

Mục tiêu: Momon chat mặc định chạy "Momon Core" (local, offline). Khi người dùng
chọn "AWS Bedrock" trong Hồ sơ Tôi và dán Function URL vào, chat gọi đám mây;
lỗi/mất mạng thì tự quay về local, không bao giờ làm hỏng luồng tiền.

 Tài khoản AWS: **429427433476** · Region: **us-east-1**

> Không lưu password / access key vào bất kỳ file nào. Lambda dùng IAM role của
> chính nó, trình duyệt chỉ biết Function URL công khai.

---

## Bước 1 — Tạo Lambda (Node.js 20.x)

1. AWS Console → Lambda → **Create function** → *Author from scratch*.
2. Name: `momon-bedrock-bridge` · Runtime: **Node.js 20.x** · Architecture: arm64 (tuỳ chọn).
3. Bấm **Create function**.

## Bước 2 — Dán code

1. Mở tab **Code** của function.
2. Xoá nội dung `index.mjs` mẫu, dán toàn bộ file `index.mjs` trong thư mục này.
   - Giữ đúng tên file `index.mjs` (handler = `index.handler`).
3. **Deploy**.
4. (Không cần tạo `package.json` hay upload `node_modules`: `@aws-sdk/client-bedrock-runtime`
   đã có sẵn trong runtime Node.js 20.x.)

Kiểm tra nhanh: tab **Test** → tạo event JSON rỗng `{}` → Test.
Kết quả mong đợi: trả về `200` với `{ "text": "..." }`.

## Bước 3 — Cấp quyền Bedrock cho IAM role

1. Tab **Configuration** → **Permissions** → bấm tên *Execution role*.
2. **Add permissions** → **Attach policies**.
3. Tìm và chọn **AmazonBedrockFullAccess** → **Add permissions**.
4. (Nếu dùng model Claude của Anthropic: Bedrock → *Model access* → bật
   *Anthropic Claude 3.5* và chờ trạng thái *Access granted*.)

## Bước 4 — Bật Function URL và dán vào Momon

1. Tab **Configuration** → **Function URL** → **Create function URL**.
2. Auth type: **NONE** → Save.
3. Copy URL (dạng `https://<id>.lambda-url.us-east-1.on.aws/`).
4. Mở Momon → **Tôi** (Hồ sơ Tôi) → mục *AI / Momon Core ↔ AWS Bedrock* →
   chọn **AWS Bedrock**, dán URL, **Lưu**.
5. Quay lại chat: badge trên header phải hiện **☁️ AWS Bedrock**.
   Bấm badge mở lại Hồ sơ Tôi để đổi/ xoá URL.

---

## Giao thức (giữa Momon và Lambda)

Request `POST` JSON:

```json
{ "modelId": "us.amazon.nova-lite-v1:0", "systemPrompt": "...", "message": "..." }
```

Response `200`:

```json
{ "text": "câu trả lời", "modelUsed": "us.amazon.nova-lite-v1:0" }
```

Lỗi: `502 { "error": "..." }`. Mọi response đều kèm CORS `*`.

## Xoá / thu hồi

Xoá Function URL (hoặc xoá function) là bridge tự fallback về **Momon Core**;
không có secret nào nằm ở phía trình duyệt để phải thu hồi.