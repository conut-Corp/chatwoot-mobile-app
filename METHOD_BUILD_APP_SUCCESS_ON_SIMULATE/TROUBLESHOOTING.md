# Troubleshooting matrix

| Symptom | Layer | Likely cause | Safe response | Pass evidence |
|---|---|---|---|---|
| `different roots` / Expo config plugin resolution error | Dependency | Node/Expo đang resolve nhiều root hoặc PATH cũ | Dừng install/build song song; xác nhận `NODE_PATH`, root `node_modules`, package link target; install lại tuần tự nếu cần | Direct package resolution cùng một root |
| Generated autolinking còn `C:\pnpm` trong khi hiện tại là `C:\cw` | Autolinking | Gradle generated files stale | Backup generated autolinking; chạy `generateAutolinkingPackageList` và `generateAutolinkingNewArchitectureFiles` với `--rerun-tasks` | Generated files chỉ trỏ layout hiện tại |
| `manifest build.ninja still dirty after 100 tries` | CMake | `.cxx` giữ cache/path cũ | Xác nhận không có Ninja; move `android/app/.cxx` vào backup timestamped; build lại đúng ABI | Gradle `BUILD SUCCESSFUL`, không lặp manifest |
| `Unable to resolve @welldone-software/why-did-you-render/jsx-runtime` | Metro resolver | pnpm virtual store ngoài cây project; Babel dùng JSX runtime ở root devDependency | Thêm resolver mapping có kiểm soát hoặc cấu hình package layout đúng; không sửa node_modules | Metro vượt qua module và bundle tiếp tục |
| `Unable to resolve react` từ package trong `C:\cw` | Metro resolver | Peer dependency không leo được về project root | Dùng `nodeModulesPaths` và map root `react`/`react-native` nếu layout yêu cầu | Bundle không còn lỗi peer resolution |
| `Could not find component config for native component` | Metro/RN codegen | Android đang chọn `lib/module` thay vì RN source spec | Android ưu tiên `react-native` main field; web giữ resolver fields riêng | Metro Android `bundling:done` |
| `Unable to load script` / `Could not connect` | JS runtime | Metro chưa chạy, port sai hoặc reverse chưa có | Start một Metro; `adb reverse tcp:8081 tcp:8081`; force-stop/relaunch; capture fresh logcat | Bundle HTTP thành công, activity sống |
| HTTP 500 từ `/.expo/.virtual-metro-entry.bundle` | Metro | Transform/resolution error, không phải native APK | Đọc body/error mới nhất trong Metro/logcat; sửa đúng package/resolver; không rebuild native vô ích | Metro event done |
| APK cài được nhưng activity crash | Native/runtime | Native module, manifest, ABI hoặc config lỗi | Lọc logcat theo PID/package; phân loại native vs JS; không kết luận từ install success | Không có `FATAL EXCEPTION`, activity foreground |
| `BUILD SUCCESSFUL` nhưng không thấy APK | Artifact | Đọc nhầm variant/output path hoặc file cũ | Tìm `android/app/build/outputs/apk`; kiểm tra timestamp/hash và variant task | APK mới có hash/report |
| Emulator `offline`/`unauthorized` | Device | ADB transport chưa sẵn sàng | Chỉ restart emulator/ADB theo quyền user; chờ `device`; không chạy install khi chưa online | `adb devices` hiển thị `device` |
| Build bị treo hoặc có nhiều Gradle process | Process | Các run song song hoặc daemon stale | Dừng run do agent sở hữu sau khi xác minh PID; chạy lại tuần tự với `--no-daemon` | Một build active, log có exit code |

## Quy tắc debug

1. Lấy lỗi cuối của **run hiện tại**, không lấy dòng lịch sử trong log append-only.
2. Ghi hypothesis trước khi sửa.
3. Chỉ thay đổi một lớp.
4. Chạy lại từ checkpoint gần nhất.
5. Nếu cùng blocker lặp lại, cập nhật report với evidence thay vì chạy vô hạn.

