# Method: Build Android app successfully on an emulator

Bộ tài liệu này là runbook chuẩn để một AI agent hoặc kỹ sư có thể clone một source Android/Expo/React Native mới, build APK, cài lên Android emulator, mở app, xác nhận Metro/JS runtime và bàn giao bằng chứng reproducible.

## Bắt đầu nhanh

1. Đọc file này và `AI_AGENT_WORKFLOW.md`.
2. Đọc `BUILD_PLAYBOOK.md` theo thứ tự từ Step 0 đến Step 11.
3. Chạy script chỉ đọc môi trường: `scripts\Collect-AndroidBuildContext.ps1`.
4. Dùng `workflow\android-build-success.yaml` làm state machine cho agent.
5. Dùng `CHECKLIST.md` làm cổng nghiệm thu.
6. Ghi kết quả theo `templates\BUILD_REPORT_TEMPLATE.md` và `templates\RUN_STATE_TEMPLATE.json`.

## Cấu trúc

```text
METHOD_BUILD_APP_SUCCESS_ON_SIMULATE/
  README.md                         # cửa vào
  BUILD_PLAYBOOK.md                 # hướng dẫn từng bước đầy đủ
  AI_AGENT_WORKFLOW.md              # cách agent suy luận, phối hợp và dừng an toàn
  CHECKLIST.md                      # checklist Definition of Done
  TROUBLESHOOTING.md                # bảng lỗi -> nguyên nhân -> cách xử lý
  WORKFLOW_ANDROID_BUILD_SUCCESS.mmd# sơ đồ luồng
  workflow/
    android-build-success.yaml     # workflow machine-readable
  templates/
    BUILD_REPORT_TEMPLATE.md       # mẫu báo cáo bàn giao
    RUN_STATE_TEMPLATE.json        # mẫu trạng thái cho memory/index
  examples/
    chatwoot-reference-run.md      # run thành công thực tế của project này
  scripts/
    Collect-AndroidBuildContext.ps1# preflight không build/không xóa dữ liệu
```

## Phạm vi và nguyên tắc

- Áp dụng cho source clone mới có Android Gradle project; Expo/RN là trường hợp tham chiếu chính.
- Tách rõ 4 lớp: dependency layout, autolinking, native build, JS runtime.
- Mỗi lần chỉ chạy một tác vụ nặng thuộc nhóm pnpm/Gradle/CMake; tránh race condition.
- Không dùng `git reset --hard`, không xóa rộng `node_modules`, `.gradle`, `.cxx` hoặc workspace.
- Cache generated bị stale phải được xác minh path trước, rồi move vào thư mục backup timestamped; chỉ xóa khi user đã cho phép rõ ràng.
- Mọi kết luận phải có log, exit code, artifact path hoặc trạng thái emulator làm bằng chứng.
- Debug APK cần Metro; production/standalone APK không được giả định là cần Metro.

## Definition of Done

Một run chỉ được ghi là `runtime_verified` khi tất cả điều kiện sau đúng:

- [ ] Repo, package manager, Gradle wrapper, JDK và Android SDK đã được xác định.
- [ ] Emulator online; ABI build khớp ABI emulator.
- [ ] Dependency resolution nhất quán; không còn symlink/autolinking trỏ vào virtual store cũ.
- [ ] Gradle kết thúc `BUILD SUCCESSFUL` với exit code `0`.
- [ ] APK tồn tại đúng variant, package name và SHA-256 đã ghi lại.
- [ ] `adb install -r` trả `Success`.
- [ ] Activity chính foreground trên đúng emulator.
- [ ] Với debug APK: Metro bundle Android hoàn tất; không có JS load failure hoặc fatal crash.
- [ ] Log, screenshot tùy chọn, report và next actions được lưu.

## Reference run của Chatwoot Mobile

Run tham chiếu đã đạt:

- ABI `x86_64`, emulator `emulator-5554`, AVD `Pixel_10_Pro_XL`.
- APK `android\app\build\outputs\apk\debug\app-debug.apk`.
- SHA-256 `25A87E8754F3DE8D978AC05444B8B0CA1DC300FE14BCEADB4E22C866BC64C52C`.
- Gradle: `908 actionable tasks: 19 executed, 889 up-to-date`.
- Metro: `4362` modules, bundle completed.
- Evidence gốc: `D:\PROJECT_AGENTIC_WORK\chatwoot-mobile-app\PLAN-FIX-BUGS`.

Xem chi tiết tại `examples\chatwoot-reference-run.md`.

