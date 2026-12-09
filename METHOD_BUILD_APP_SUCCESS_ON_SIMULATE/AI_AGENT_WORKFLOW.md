# AI agent workflow — Build Android app successfully on emulator

## Vai trò

### Coordinator

- đọc plan, repo state và team instructions;
- chọn device/ABI và duy trì một run id;
- phân công theo tầng, không cho chạy song song các tác vụ nặng;
- quyết định pass/fail dựa trên evidence.

### Investigator

- chỉ đọc trạng thái, log, process, symlink và generated files;
- trả về hypothesis có path/line/log evidence;
- không tự sửa khi chưa được chỉ định là fixer.

### Fixer

- là worker duy nhất sửa một lớp tại một thời điểm;
- backup generated state trước khi move/reset;
- ghi diff và lý do sửa;
- không sửa `node_modules` để che lỗi dependency.

### Verifier

- chạy lại command tối thiểu từ checkpoint;
- kiểm tra exit code, artifact, install, foreground activity và runtime;
- không tuyên bố “build xong” chỉ vì Gradle log có một dòng thành công cũ.

## State machine

```text
DISCOVERED
  -> PREFLIGHT_PASS
  -> DEPENDENCIES_READY
  -> AUTOLINKING_SYNCED
  -> NATIVE_CACHE_READY
  -> APK_BUILT
  -> APK_VALIDATED
  -> INSTALLED
  -> JS_RUNTIME_VERIFIED
  -> HANDOFF_WRITTEN
```

Các trạng thái lỗi:

```text
ANY_STATE -> BLOCKED_WITH_EVIDENCE
BLOCKED_WITH_EVIDENCE -> FIX_APPLIED -> nearest checkpoint
```

## Protocol cho mỗi task

### Trước khi hành động

1. Đọc `README.md`, `BUILD_PLAYBOOK.md`, `TROUBLESHOOTING.md`.
2. Đọc source-specific plan và `git status`.
3. Tạo `runId = yyyyMMdd-HHmmss`.
4. Chọn `DeviceSerial` và `TargetAbi` từ `adb`, không đoán.
5. Kiểm tra process để bảo đảm không có pnpm/Gradle/Ninja run cũ.

### Trong khi hành động

- một command nặng tại một thời điểm;
- mỗi command có start/end time, stdout/stderr và exit code;
- không dùng broad clean;
- không reset user changes;
- nếu thấy path cũ như `C:\pnpm` và hiện tại là `C:\cw`, dừng để reconcile dependency/autolinking;
- ưu tiên move backup hơn delete;
- không mở thêm agent fixer khi fixer hiện tại chưa kết thúc.

### Sau mỗi checkpoint

Agent phải trả về một record ngắn:

```yaml
runId: "20261209-190000"
stage: "APK_BUILT"
status: "success"
command: "gradlew ..."
exitCode: 0
evidence:
  - "D:\\...\\assemble.log"
nextAction: "validate APK hash and install"
```

## Prompt contract cho clone source mới

```text
OBJECTIVE:
  Build and launch the cloned Android app on the connected emulator.

INPUTS:
  ProjectRoot, OutputDir, device serial, repository instructions.

MUST:
  1. Detect package manager and ABI from the machine.
  2. Preserve dirty worktree and user changes.
  3. Run dependency, autolinking, CMake, Gradle, ADB and Metro sequentially.
  4. Save every command result under OutputDir.
  5. Verify APK SHA-256, install Success, foreground Activity and runtime logcat.

MUST NOT:
  1. Run parallel pnpm/Gradle/CMake builds.
  2. Run git reset --hard or broad recursive deletion.
  3. Claim success from a stale log or APK timestamp alone.
  4. Copy credentials, .env secrets or Codex session databases into memory.

STOP CONDITIONS:
  Ambiguous device/ABI, unresolved stale cache path, active competing build process,
  or a fix that would overwrite user changes.

OUTPUT:
  BUILD_REPORT.md, RUN_STATE.json, artifact paths, hash, logs, known limitations,
  and next action.
```

## Cách áp dụng cho repo GitHub khác

Chỉ thay các biến project-specific:

| Biến | Lấy từ đâu |
|---|---|
| `ProjectRoot` | thư mục clone |
| `PackageManager` | lockfile/packageManager |
| `GradleTask` | `android` scripts/README |
| `ApplicationId` | `android/app/build.gradle`, manifest hoặc `aapt2` |
| `MainActivity` | manifest/dumpsys |
| `DeviceSerial` | `adb devices` |
| `TargetAbi` | `getprop ro.product.cpu.abilist` |
| `MetroCommand` | package scripts/Expo/RN setup |
| `OutputDir` | project evidence directory |

Không copy máy móc package version, virtual-store path, application id hoặc activity của Chatwoot sang repo mới.

