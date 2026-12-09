# Android build report — `<project>`

**Run ID:** `<yyyyMMdd-HHmmss>`  
**Timestamp:** `<ISO-8601 with timezone>`  
**ProjectRoot:** `<absolute path>`  
**OutputDir:** `<absolute path>`  
**Worker/agent:** `<id>`  
**Status:** `planned | in_progress | blocked | built | installed | runtime_verified`

## Objective

`<What was requested and which device/variant is in scope>`

## Environment

| Field | Value |
|---|---|
| OS | `<...>` |
| JDK | `<...>` |
| Android SDK | `<...>` |
| Node | `<...>` |
| Package manager | `<...>` |
| Expo/RN | `<...>` |
| Device serial | `<...>` |
| AVD/model | `<...>` |
| ABI | `<...>` |
| API level | `<...>` |

## Commands and results

| Stage | Command | Exit code | Duration | Evidence |
|---|---|---:|---:|---|
| dependency | `<...>` | `<...>` | `<...>` | `<log>` |
| autolinking | `<...>` | `<...>` | `<...>` | `<log>` |
| CMake cache | `<...>` | `<...>` | `<...>` | `<manifest/backup>` |
| Gradle | `<...>` | `<...>` | `<...>` | `<assemble log>` |
| install | `<...>` | `<...>` | `<...>` | `<install log>` |
| runtime | `<...>` | `<...>` | `<...>` | `<logcat/Metro>` |

## APK

- Path: `<absolute APK path>`
- Size: `<bytes>`
- SHA-256: `<hash>`
- Application ID: `<...>`
- Version: `<...>`
- Main activity: `<...>`

## Verification

- [ ] Gradle `BUILD SUCCESSFUL` and exit code `0`.
- [ ] APK metadata matches target.
- [ ] ADB install returned `Success`.
- [ ] Main activity is foreground.
- [ ] Metro bundle completed if required.
- [ ] No JS load error, HTTP 500 bundle error or fatal crash.
- [ ] Screenshot/smoke test captured if required.

## Changes and cache backups

`<Source files changed, generated caches moved, backup paths and reasons>`

## Known limitations

`<Debug Metro requirement, unavailable backend, device limitation, etc.>`

## Next action

`<Smallest concrete next step>`

