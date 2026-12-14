# Chiếc Nón Kỳ Tích

Game quiz tương tác thời gian thực cho lớp học (~50–60 học sinh chơi đồng thời), kết hợp trả lời câu hỏi tự chọn tốc độ riêng, bảng xếp hạng bục vinh danh trực tiếp và vòng quay **Chiếc Nón 8 ô** đầy kịch tính.

---

## Tính năng nổi bật

- **Phòng thi tối đa 60 người chơi** qua mã PIN 6 số hoặc quét mã QR tự động nhận IP LAN.
- **Không giới hạn thời gian từng câu hỏi thường**: học sinh trả lời theo tốc độ riêng, tập trung suy nghĩ không bị áp lực đồng hồ từng câu.
- **Tuỳ chỉnh thời lượng trận đấu (1 – 30 phút)**: chọn nhanh `2p / 3p / 5p / 6p / 10p` hoặc nhập số phút tuỳ ý ở Phòng Chờ.
- **50 nhân vật chibi vẽ tay SVG (`id: 0..49`)**: học sinh tự chọn linh vật trước khi vào phòng, kèm bộ lọc tìm kiếm nhân vật.
- **Import câu hỏi từ CSV**: hỗ trợ dấu `,` hoặc `;`, tự động nhận diện dòng tiêu đề, kèm sẵn 25 câu hỏi mẫu và template tải về.
- **Màn hình chiếu Bục Vinh Danh (`#2 – #1 – #3`) & Bảng bám đuổi (`#4+`)**: hiệu ứng âm thanh Web Audio, pháo giấy chúc mừng và thông báo sự kiện nổi bật trên cả máy chiếu lẫn điện thoại học sinh.
- **Tự động kết nối lại (`reconnect`)**: lưu phiên trong `sessionStorage` để học sinh bị rớt mạng vào lại vẫn giữ nguyên nhân vật và điểm số.

---

## Luật chơi & Cơ chế điểm

### 1. Chấm điểm & Chuỗi Fever
| Tình huống | Điểm thay đổi |
|---|---|
| Trả lời đúng (bình thường) | `+50 điểm` |
| Trả lời sai | `+0 điểm` (ngắt chuỗi Fever & chuỗi Quay nón) |
| **Chuỗi 5 câu đúng liên tiếp (`FEVER`)** | Kích hoạt Fever: mỗi câu đúng cộng thêm `+25 điểm` |
| **Cao trào 60 giây cuối** | Điểm cơ bản mỗi câu đúng tăng lên `+100 điểm` |

### 2. Chiếc Nón 8 ô (Mở khi đúng 3 câu liên tiếp — 3 giây quay siêu tốc)
| Ô quay | Tác dụng |
|---|---|
| **Tên lửa** | Cộng thẳng `+150 điểm` |
| **Đạn Băng (8s)** | Chọn 1 đối thủ để khóa lượt trả lời trong `8 giây` |
| **Quả Bom (12s)** | Gắn bom lên 1 đối thủ: hết `12s` không gỡ sẽ nổ mất `-150 điểm`; nếu trả lời đúng kịp 1 câu để gỡ sẽ nhận `+50 điểm` **và phản công trừ `-50 điểm` của người gắn bom** (không có khiên miễn nhiễm) |
| **Trộm 25% điểm** | Chọn 1 đối thủ để lấy `25%` số điểm hiện có của họ |
| **Nhân 1.5x tổng điểm** | Nhân `1.5` lần toàn bộ số điểm hiện tại |
| **Hoán đổi Top 1** | Đổi trực tiếp số điểm với người đang giữ hạng #1 |
| **x2 Điểm (20s)** | Nhân đôi điểm cơ bản cho mọi câu đúng trong `20 giây` |
| **Sét đánh (-20%)** | Ô rủi ro: mất `20%` số điểm hiện có |

### 3. Sự kiện toàn sân
Cứ mỗi **1 phút 30 giây (`90s`)**, toàn phòng bước vào một sự kiện kéo dài **30 giây** (xoay vòng luân phiên trước khi vào 60 giây cuối):
- **Gió thuận toàn sân**: x2 điểm cơ bản mỗi câu đúng trong `30s`.
- **Cơn mưa Chiếc Nón**: chỉ cần `2` câu đúng liên tiếp là được quay nón trong `30s`.
- **Mưa kho báu +100**: trả lời đúng 1 câu trong `30s` nhận ngay `+100 điểm` thưởng nóng.

---

## Khởi chạy nhanh (Quick Start)

Yêu cầu: **Node.js 20+**

### 1. Cài đặt thư viện
```bash
npm install
```

### 2. Chạy môi trường phát triển (Dev)
Chạy song song server Express/Socket.IO (`3001`) và Vite dev server (`5173`):
```bash
npm run dev
```
Mở trình duyệt tại `http://localhost:5173`.

### 3. Chạy bản Production trên máy tại lớp (Wi-Fi / LAN)
```bash
npm run build
```

Trên **Windows PowerShell**:
```powershell
$env:NODE_ENV="production"; npm start
```

Trên **macOS / Linux**:
```bash
NODE_ENV=production npm start
```

Mở `http://localhost:3000` trên máy giáo viên -> bấm **MỞ MÀN HÌNH CHIẾU**. Mã QR ở Phòng Chờ tự động gắn IP LAN của máy chủ để học sinh cùng mạng Wi-Fi quét vào chơi ngay.

> Nếu học sinh dùng 4G hoặc Wi-Fi trường chặn kết nối nội bộ, có thể mở tunnel trỏ về cổng `3000` (ví dụ `cloudflared tunnel --url http://localhost:3000`) rồi mở trang chủ bằng chính link tunnel đó để QR mang domain công khai.

---

## Triển khai lên Render

Repository đã tích hợp sẵn [`render.yaml`](./render.yaml) cho **Render Web Service** (chạy liên tục giữ Socket.IO, không dùng Vercel Serverless):

- **Build Command:** `npm ci --include=dev && npm run build`
- **Start Command:** `npm start`
- **Health Check:** `/api/health`
- **Biến môi trường:** `NODE_ENV=production`

Đưa repo lên GitHub rồi chọn **New → Blueprint** trên Render để deploy trực tiếp. *(Nếu dùng gói Render Free, mở trang web trước giờ học khoảng 1 phút để đánh thức server sau trạng thái ngủ đông.)*

---

## Định dạng file CSV câu hỏi

Tải mẫu trực tiếp tại endpoint `/api/sample-csv` hoặc dùng nút **Tải CSV mẫu** trong Phòng Chờ.

- Hỗ trợ dấu phân cách `,` hoặc `;` (tự động nhận diện).
- Gồm **6 cột**: `question,optionA,optionB,optionC,optionD,correct`
- Cột `correct` chấp nhận `A` / `B` / `C` / `D`, `1` / `2` / `3` / `4`, hoặc nội dung khớp chính xác với 1 trong 4 đáp án.

```csv
question,optionA,optionB,optionC,optionD,correct
Thủ đô của Việt Nam là thành phố nào?,TP. Hồ Chí Minh,Hà Nội,Đà Nẵng,Huế,B
Kết quả của 15 x 4 bằng bao nhiêu?,45,50,60,75,C
```

---

## Lệnh kiểm tra & Cấu hình

| Script / Biến | Mô tả | Mặc định |
|---|---|---|
| `npm run dev` | Chạy API + Vite đồng thời để dev | Cổng `3001` & `5173` |
| `npm run build` | Build giao diện production vào `dist/` | — |
| `npm start` | Chạy server Express + Socket.IO | Cổng `3000` (`production`) / `3001` |
| `npm test` | Chạy toàn bộ unit test & test tải 50 người (`vitest run`) | 15 tests |
| `npm run typecheck` | Kiểm tra kiểu TypeScript (`tsc --noEmit`) | — |
| `PORT` | Cổng lắng nghe HTTP/Socket.IO | `3000` (prod) / `3001` (dev) |
| `NODE_ENV` | `production` để serve static `dist/` trên cùng server | — |

### Cấu trúc thư mục
```text
├── shared/          # Kiểu dữ liệu & hằng số dùng chung client/server
├── server/          # GameRoomEngine, CSV parser, Socket.IO server & tests
├── src/             # Giao diện React + Tailwind v4 + Motion + âm thanh Web Audio
├── render.yaml      # Cấu hình Blueprint triển khai lên Render
└── package.json
```
