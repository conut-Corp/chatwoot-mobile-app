# Android emulator build playbook — từng bước

## Step 0 — Đặt mục tiêu và khóa phạm vi

Ghi trước khi chạy lệnh:

```text
ProjectRoot      = đường dẫn source clone
OutputDir        = <ProjectRoot>\PLAN-FIX-BUGS hoặc thư mục evidence tương đương
DeviceSerial     = serial emulator từ adb devices
TargetAbi        = ABI thực tế của emulator
Variant          = debug/release theo mục tiêu
ApplicationId    = package name từ Gradle/manifest
```

Không bắt đầu build khi chưa biết đang build cho emulator nào. Không chạy hai phiên `pnpm install`, Gradle hoặc CMake đồng thời.

## Step 1 — Đọc repo và xác định toolchain

Kiểm tra tối thiểu:

```powershell
Set-Location <ProjectRoot>
git status --short --branch
Get-ChildItem -Force
rg --files -g 'package.json' -g 'pnpm-lock.yaml' -g 'yarn.lock' -g 'package-lock.json' -g 'android/gradlew*' -g 'app.json' -g 'app.config.*' -g 'metro.config.*'
```

Xác định:

- package manager từ lockfile và `package.json`; không tự đổi pnpm sang npm/yarn;
- có `android\gradlew.bat` hay cần generate native project;
- Expo/RN version, Android Gradle Plugin, compile SDK và application id;
- scripts build có sẵn;
- thay đổi dirty của người dùng. Không reset hoặc overwrite các thay đổi đó.

Đọc `PLAN-FIX-BUGS`, issue/plan hiện có và các instruction của team trước khi sửa nguồn.

## Step 2 — Preflight JDK, Android SDK, Node và emulator

Kiểm tra command/tool:

```powershell
java -version
adb version
adb devices -l
Get-Command node,pnpm,npm,yarn -ErrorAction SilentlyContinue
```

Nếu `adb` không có trong PATH, dùng `<ANDROID_SDK>\platform-tools\adb.exe`. Nếu Node/pnpm nằm trong runtime bundle của agent, đưa đúng thư mục vào PATH của process build; không thay đổi global machine config nếu không cần.

Chọn một device `device`, không dùng emulator đang `offline` hoặc `unauthorized`:

```powershell
adb devices
adb -s <serial> shell getprop ro.product.cpu.abilist
adb -s <serial> shell getprop ro.product.cpu.abi
adb -s <serial> shell getprop ro.build.version.sdk
```

Ví dụ emulator reference trả `x86_64,arm64-v8a`, nên build primary ABI là `x86_64`. Không chọn ABI theo thói quen; chọn theo output của emulator.

## Step 3 — Chuẩn hóa dependency layout

Kiểm tra `.npmrc`, lockfile và link target:

```powershell
Get-Content .npmrc -ErrorAction SilentlyContinue
pnpm --version
Test-Path pnpm-lock.yaml
pnpm list --depth 0
```

Lệnh install thực tế phải theo trạng thái repo:

- Có cache đầy đủ và team yêu cầu offline: dùng `pnpm install --offline --force` tuần tự.
- Clone mới có network: ưu tiên `pnpm install --frozen-lockfile`.
- npm/yarn: dùng `npm ci` hoặc lệnh tương ứng với lockfile.

Sau install, kiểm tra package quan trọng và target junction/symlink:

```powershell
Get-Item node_modules\react -Force
Get-Item node_modules\react-native -Force
Get-Item node_modules\expo -Force
Get-Item node_modules\react-native-reanimated -Force
```

Nếu source hiện dùng virtual store mới như `C:\cw` nhưng generated data còn trỏ `C:\pnpm`, dừng trước khi build và chuyển sang Step 4. Không chạy install mới trong lúc Gradle đang chạy.

## Step 4 — Đồng bộ Expo/RN autolinking

Autolinking là generated state, không phải nơi để sửa tay lâu dài. Xác định file generated stale trong `android\build\generated\autolinking` và các task Gradle.

Chạy tuần tự, ghi log:

```powershell
Set-Location <ProjectRoot>\android
.\gradlew.bat :app:generateAutolinkingPackageList --rerun-tasks --no-daemon --console=plain
.\gradlew.bat :app:generateAutolinkingNewArchitectureFiles --rerun-tasks --no-daemon --console=plain
```

Sau đó kiểm tra:

```powershell
rg -n 'C:\\pnpm|C:/pnpm|C:\\cw|C:/cw' build\generated\autolinking
```

Kết quả đúng là generated files trỏ vào dependency layout hiện tại, không còn path cũ. Nếu có backup, lưu dưới `PLAN-FIX-BUGS\backup-autolinking-<timestamp>` và ghi manifest path/time/reason.

## Step 5 — Xử lý CMake/native cache stale

Lỗi điển hình:

```text
ninja: error: manifest 'build.ninja' still dirty after 100 tries
```

Thường do `.cxx` giữ absolute path/autolinking cũ. Kiểm tra trước:

```powershell
rg -n 'C:\\pnpm|C:/pnpm|C:\\cw|C:/cw' android\app\.cxx android\build -g '*.ninja' -g '*.cmake' -g '*.json'
```

Nếu cache stale:

1. Xác nhận không còn Gradle/Ninja đang chạy.
2. Move `android\app\.cxx` vào `PLAN-FIX-BUGS\backup-app-cxx-<timestamp>`; không xóa thẳng.
3. Ghi `cxx-cache-reset.json` gồm source, backup, lý do, timestamp.
4. Để Gradle tạo lại cache cho đúng ABI.

Không dùng `gradlew clean` hoặc xóa cả workspace để che giấu nguyên nhân. Cache generated có thể tái tạo; source code và user changes thì không.

## Step 6 — Build APK đúng ABI

Thiết lập environment trong cùng PowerShell process:

```powershell
$env:JAVA_HOME = '<JDK 17 root>'
$env:ANDROID_HOME = '<Android SDK root>'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:NODE_PATH = '<ProjectRoot>\node_modules'
$env:Path = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;<NodeDir>;<PnpmDir>;" + $env:Path
```

Build reference cho emulator x86_64:

```powershell
Set-Location <ProjectRoot>\android
.\gradlew.bat app:assembleDebug -x lint -x test --no-daemon --max-workers=2 --console=plain -PreactNativeArchitectures=x86_64
```

Quy tắc:

- dùng `gradlew.bat` của repo;
- `--no-daemon` giảm process treo giữa các run;
- `--max-workers=2` giảm memory/race trên máy agent;
- `-PreactNativeArchitectures` phải khớp ABI đã đọc từ emulator;
- ghi stdout/stderr vào log và lưu exit code;
- chỉ kết luận thành công khi có cả `BUILD SUCCESSFUL` và exit code `0`.

## Step 7 — Kiểm tra APK trước khi cài

```powershell
$apk = '<ProjectRoot>\android\app\build\outputs\apk\debug\app-debug.apk'
Test-Path $apk
Get-FileHash $apk -Algorithm SHA256
& '<Android SDK>\build-tools\<version>\aapt2.exe' dump badging $apk
```

Đối chiếu:

- package name/application id;
- version code/version name;
- min/target/compile SDK;
- file size hợp lý;
- native libraries có ABI cần thiết.

Ghi SHA-256 vào report để lần sau biết APK có thay đổi thật hay chỉ là file cũ.

## Step 8 — Cài APK và mở Activity

```powershell
adb -s <serial> install -r <apk>
adb -s <serial> shell pm path <applicationId>
adb -s <serial> shell am force-stop <applicationId>
adb -s <serial> shell monkey -p <applicationId> 1
adb -s <serial> shell dumpsys activity activities | Select-String 'mResumedActivity|mFocusedApp'
```

Expected:

- install trả `Success`;
- `pm path` trả APK package path;
- foreground activity đúng package/activity;
- process vẫn sống sau vài giây.

## Step 9 — Xác nhận JS runtime cho debug APK

Debug APK của Expo/RN thường cần Metro. Khởi động một Metro duy nhất và lưu PID/command/log:

```powershell
Set-Location <ProjectRoot>
$env:EXPO_NO_DOCTOR = '1'
$env:NODE_PATH = '<ProjectRoot>\node_modules'
& node node_modules\expo\bin\cli start --dev-client --port 8081 --clear
```

Ở process khác chỉ chạy lệnh ADB nhẹ:

```powershell
adb -s <serial> reverse tcp:8081 tcp:8081
adb -s <serial> logcat -c
adb -s <serial> shell am force-stop <applicationId>
adb -s <serial> shell monkey -p <applicationId> 1
Start-Sleep 45
adb -s <serial> logcat -d > <OutputDir>\logcat-runtime.txt
```

Đọc `metro:bundling:done` của platform Android. Không xem các lỗi lịch sử ở file append-only như lỗi của run hiện tại; lọc theo timestamp/run marker.

Runtime pass khi:

- Metro bundle Android done;
- không có `Unable to load script`, `Could not connect`, HTTP 500 bundle, `FATAL EXCEPTION`;
- activity vẫn foreground;
- screenshot/logcat đã lưu nếu cần kiểm tra UI.

## Step 10 — Triage đúng tầng khi thất bại

Phân loại trước khi sửa:

```text
install/dependency -> autolinking -> CMake/Ninja -> Gradle -> APK/ADB -> Metro/JS -> app behavior
```

Mỗi lần sửa chỉ nhắm một tầng, tạo log mới, rồi chạy lại từ checkpoint gần nhất. Xem `TROUBLESHOOTING.md` để map lỗi cụ thể.

## Step 11 — Bàn giao và lưu memory

Tạo report gồm:

- objective, timestamp, machine/device/ABI;
- toolchain versions và dependency layout;
- commands đã chạy, exit code, duration;
- APK path, size, SHA-256, package/activity;
- autolinking/CMake backup nếu có;
- log paths, screenshot path;
- source files đã đổi;
- known limitation và next action.

Lưu log chi tiết ở `<ProjectRoot>\PLAN-FIX-BUGS`. Lưu handoff/STATE/index dẫn xuất ở `D:\TEAMS_AI_AGENT\HISTORY_MEMORY_COWORKERS`; không copy session database, credential hoặc raw secret vào memory.
