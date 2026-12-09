# Chatwoot Mobile Android build handoff

**Thời điểm:** 2026-12-09, Asia/Ho_Chi_Minh  
**Project:** `D:\PROJECT_AGENTIC_WORK\chatwoot-mobile-app`  
**Team instructions:** `D:\TEAMS_AI_AGENT\AI_AGENT_AUTO_NEW_AI_AGENT`, `AI_FIND_ISSUE.md`, `AI_FIX_BUGS.md`, `AI_SENIOR_APPROACH.md`

## Kết quả

- Gradle Android debug build: **SUCCESS**.
- ABI: `x86_64`, khớp emulator `emulator-5554` / `Pixel_10_Pro_XL`.
- APK: `android\app\build\outputs\apk\debug\app-debug.apk`.
- SHA-256: `25A87E8754F3DE8D978AC05444B8B0CA1DC300FE14BCEADB4E22C866BC64C52C`.
- Package: `com.conut.chatwoot`, version `4.11.6`, target SDK 36.
- Cài đặt bằng ADB: **Success**.
- Activity foreground: `com.conut.chatwoot/.MainActivity`.
- Metro Android bundle: **done**, `4362` modules, khoảng `49.4s`.
- Runtime clean logcat: không có `Unable to load script`, `Could not connect`, `FATAL EXCEPTION` hoặc crash native.

## Các log chính

- Build thành công: `assemble-x86_64-cw-final.log`.
- Autolinking hiện tại: `regen-autolinking-cw.log`, `regen-autolinking-cmake-cw.log`.
- Runtime sau resolver fix: `logcat-metro-nativefields-x86_64.txt`.
- Sự kiện Metro: `.expo\dev\logs\start.log` và `metro-dev-client-nativefields.log`.
- Ảnh xác nhận emulator: `emulator-x86_64-runtime.png`.

## Thay đổi kỹ thuật trong lần tiếp tục này

`metro.config.js` được bổ sung resolver cho pnpm virtual store `C:\cw`:

1. map root `why-did-you-render`, `react`, `react-native` qua `extraNodeModules`;
2. thêm `nodeModulesPaths` trỏ tới `project\node_modules`;
3. Android ưu tiên `react-native` main field để RN codegen đọc source spec, còn web giữ `browser/module/main`.

Thay đổi này giải quyết chuỗi lỗi Metro do virtual store nằm ngoài cây project và cho phép bundle Android hoàn tất. Không chỉnh sửa package trong `node_modules`.

## Cache và backup

- Autolinking cũ: `backup-autolinking-20261209-183939`.
- CMake native cache cũ: `backup-app-cxx-20261209-184653`.
- Không chạy `clean` diện rộng, không reset worktree, không xóa thay đổi có sẵn của người dùng.

## Process đang giữ

Metro dev client được giữ để có thể tương tác/debug tiếp:

- PID hiện tại: `22500`.
- Port: `8081`.
- Record: `metro-process-nativefields.json`.

Debug APK cần Metro ở port 8081; APK production/standalone sẽ không có yêu cầu này.

## Handoff tiếp theo

1. Nếu cần kiểm thử nghiệp vụ, thao tác trực tiếp trên emulator đang mở.
2. Nếu sửa JS/TS, giữ Metro hiện tại và lấy logcat mới vào `PLAN-FIX-BUGS`.
3. Nếu đổi native dependency/autolinking, đọc lại team instructions và chạy tuần tự: dependency -> autolinking -> Gradle -> install -> runtime.

