# Reference run — Chatwoot Mobile App, 2026-12-09

Đây là ví dụ đã chạy thành công, dùng để đối chiếu khi agent áp dụng playbook cho clone khác.

## Input

- Project: `D:\PROJECT_AGENTIC_WORK\chatwoot-mobile-app`
- Device: `emulator-5554`
- AVD: `Pixel_10_Pro_XL`
- ABI: `x86_64`
- Package: `com.conut.chatwoot`
- Variant: debug
- Dependency layout: pnpm isolated, virtual store `C:\cw`

## Sequence

1. Đọc team instructions và plan hiện có.
2. Kiểm tra process, emulator ABI và repo state.
3. Phát hiện generated autolinking/CMake cache còn path cũ `C:\pnpm`.
4. Backup autolinking cache vào `PLAN-FIX-BUGS\backup-autolinking-20261209-183939`.
5. Regenerate autolinking package list và New Architecture CMake files.
6. Move `.cxx` stale cache vào `PLAN-FIX-BUGS\backup-app-cxx-20261209-184653`.
7. Build tuần tự:

   ```powershell
   .\gradlew.bat app:assembleDebug -x lint -x test --no-daemon --max-workers=2 --console=plain -PreactNativeArchitectures=x86_64
   ```

8. Xác nhận `BUILD SUCCESSFUL in 2m 27s`, `908 actionable tasks`, exit code `0`.
9. Tính SHA-256 APK và cài bằng `adb install -r`.
10. Khởi động Metro dev client, thêm `adb reverse tcp:8081 tcp:8081`.
11. Sửa resolver Metro cho pnpm virtual store: root module mapping, `nodeModulesPaths`, Android `react-native` main fields.
12. Relaunch app; Metro bundle Android hoàn tất `4362` modules.
13. Lưu logcat sạch, screenshot và handoff.

## Output

- APK: `D:\PROJECT_AGENTIC_WORK\chatwoot-mobile-app\android\app\build\outputs\apk\debug\app-debug.apk`
- APK SHA-256: `25A87E8754F3DE8D978AC05444B8B0CA1DC300FE14BCEADB4E22C866BC64C52C`
- Build log: `D:\PROJECT_AGENTIC_WORK\chatwoot-mobile-app\PLAN-FIX-BUGS\assemble-x86_64-cw-final.log`
- Runtime logcat: `D:\PROJECT_AGENTIC_WORK\chatwoot-mobile-app\PLAN-FIX-BUGS\logcat-metro-nativefields-x86_64.txt`
- Screenshot: `D:\PROJECT_AGENTIC_WORK\chatwoot-mobile-app\PLAN-FIX-BUGS\emulator-x86_64-runtime.png`
- Report: `D:\PROJECT_AGENTIC_WORK\chatwoot-mobile-app\PLAN-FIX-BUGS\FINAL_BUILD_REPORT_2026-12-09.md`

## Why this run is valid

- Native build success được chứng minh bằng Gradle marker và exit code.
- Artifact được hash và inspect bằng package metadata.
- Install và foreground activity được xác nhận bằng ADB.
- Debug runtime được xác nhận bằng Metro bundle done và logcat không có lỗi load/crash.
- Các cache generated đã backup, không dùng broad destructive clean.

