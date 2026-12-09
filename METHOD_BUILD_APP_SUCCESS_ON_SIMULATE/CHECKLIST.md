# Android emulator build checklist

## A. Repository intake

- [ ] `ProjectRoot` đã xác định.
- [ ] `git status --short --branch` đã lưu.
- [ ] User changes đã được bảo vệ.
- [ ] Package manager và lockfile đã xác định.
- [ ] Gradle wrapper/native project đã xác định.
- [ ] Existing plan/issue/team instructions đã đọc.

## B. Machine and emulator

- [ ] JDK version hợp lệ.
- [ ] Android SDK, platform-tools và build-tools sẵn sàng.
- [ ] `adb devices -l` có đúng một target `device`.
- [ ] Emulator ABI đã đọc bằng `getprop`.
- [ ] `TargetAbi` build khớp emulator.
- [ ] Không có pnpm/Gradle/Ninja process cạnh tranh.

## C. Dependencies and generated state

- [ ] `.npmrc`/package manager layout đã ghi.
- [ ] Dependency install hoàn tất với lockfile phù hợp.
- [ ] Root packages resolve đúng target hiện tại.
- [ ] Autolinking package list regenerated.
- [ ] New Architecture/CMake autolinking regenerated nếu dự án dùng.
- [ ] Không còn absolute path tới virtual store cũ.
- [ ] `.cxx` stale đã được backup/move có manifest nếu cần.

## D. Build

- [ ] `JAVA_HOME`, `ANDROID_HOME`, `NODE_PATH`, PATH đã ghi.
- [ ] Gradle command đã lưu nguyên văn.
- [ ] `BUILD SUCCESSFUL` xuất hiện trong log.
- [ ] Gradle exit code là `0`.
- [ ] APK path tồn tại.
- [ ] APK SHA-256 đã ghi.
- [ ] `aapt2 dump badging` khớp package/version/SDK.

## E. Emulator install/runtime

- [ ] `adb install -r` trả `Success`.
- [ ] `pm path` xác nhận package.
- [ ] Activity đúng foreground.
- [ ] Debug Metro chạy đúng port nếu cần.
- [ ] `adb reverse` đã cấu hình.
- [ ] Android bundle `done`.
- [ ] Không có JS load failure/HTTP 500/FATAL EXCEPTION.
- [ ] Screenshot hoặc smoke test evidence đã lưu.

## F. Handoff

- [ ] `BUILD_REPORT.md` hoàn chỉnh.
- [ ] `RUN_STATE.json` hợp lệ.
- [ ] Logs nằm trong `PLAN-FIX-BUGS` hoặc OutputDir.
- [ ] Cache backup paths được ghi.
- [ ] Source diff được ghi.
- [ ] Known limitation và next action được ghi.
- [ ] Curated memory được cập nhật; không lưu secret/session database.

