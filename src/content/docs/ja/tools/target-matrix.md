---
title: "Target × Host サポートマトリクス"
description: "6つのホストと4つのディスパッチモード全体におけるxllvmおよびxgccの完全なサポートマトリクス。"
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/docs/target-matrix.md"
---

> **ソース:** [`cross-toolchains/xcompiler/docs/target-matrix.md`](https://github.com/cross-toolchains/xcompiler/blob/main/docs/target-matrix.md)
このドキュメントでは、サポートされている全 6 ホスト上の `xllvm` と `xgcc` における正確なコンパイラバックエンドの対応状況をまとめており、`xcompiler` / `xforge` のディスパッチ戦略を選択・調整する際の指針として活用できます。

また、CLI からいつでも最新のマトリクスを直接表示できます:

```sh
xcompiler matrix
```

---

## 1. 4モードディスパッチポリシー

`xllvm` と `xgcc` はそれぞれ単体では**厳密（strict）**に動作し、暗黙のうちにバックエンドを切り替えることはありません。  
フォールバックは `xcompiler` ディスパッチ層にある2つの直交するパラメータ（`backend`、`fallback`）によってのみ制御され、`fallback` のデフォルトは **`false`** です:

| モード | Rust (`ResolveOptions`) | CLI | 挙動 | 主なユースケース |
| :--- | :--- | :--- | :--- | :--- |
| **Strict LLVM** *(デフォルト)* | `backend: Llvm, fallback: false` | `--backend llvm` | `xllvm` を使用。`xllvm` がターゲットに未対応の場合は失敗 | 再現性の高い LLVM 専用ビルド |
| **Strict GCC** | `backend: Gcc, fallback: false` | `--backend gcc` | `xgcc` を使用。`(host, target)` 向けのビルド済み GCC が存在しない場合は失敗 | 厳密な GNU/GCC ABI または組み込みビルド |
| **LLVM 優先、GCC フォールバック** | `backend: Llvm, fallback: true` | `--backend llvm --fallback` | `xllvm` を優先。LLVM にバックエンドがない場合は `xgcc` にフォールバック | `xtensa-esp-elf`（ESP32/S2/S3）を含むあらゆるターゲットのクロスビルド |
| **GCC 優先、LLVM フォールバック** | `backend: Gcc, fallback: true` | `--backend gcc --fallback` | `xgcc` を優先。現在のホスト向けのビルド済み GCC がない場合は `xllvm` にフォールバック | Windows からの Linux クロスビルド（`x86_64-unknown-linux-gnu`）、macOS/iOS/Android ターゲット |

### CLI の例

```sh
# Strict GCC（Windows -> x86_64-unknown-linux-gnu では失敗）
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc

# GCC 優先、LLVM フォールバック（Linux/macOS では xgcc を使用し、Windows では xllvm にフォールバック）
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc --fallback

# LLVM 優先、GCC フォールバック（xtensa-esp-elf は xgcc へ、それ以外はすべて xllvm へルーティング）
xcompiler resolve --target xtensa-esp-elf --backend llvm --fallback
```

---

## 2. サポートマトリクス

**列の見方:**
- **`xllvm (all 6 hosts)`**: `xllvm` は全 6 ホスト（`linux-x64`、`linux-arm64`、`darwin-arm64`、`darwin-x64`、`win-x64`、`win-arm64`）向けにポータブルな `clang` + `lld` を提供しているため、同一内容の 6 列ではなく 1 列にまとめています。OS のヘッダーやライブラリについては、記載されている `xsysroot` クレート（`xlinux`、`xmac`、`xwindows` など）と組み合わせて使用してください。
- **`xgcc (<host>)`**: ビルド済みクロス **GCC** ツールチェーンはホスト OS/アーキテクチャによって異なるため、各ホストごとにどの `xgcc` アップストリームプロバイダ（`xPack`、`gnu-cross`、`musl-cross`、`messense`、`Arm`、`Espressif`）からダウンロードされるかを示しています。
- **`—`**: そのホスト上の該当バックエンドでは利用不可（strict モードでは失敗し、`--fallback` 有効時はもう一方のバックエンドへルーティングされます）。

> **Windows ARM64 (`win-arm64`)**: `xllvm` はネイティブな `win-arm64` バイナリを提供します。`*` が付いた `xgcc` エントリは、Windows Prism x64 エミュレーション経由で `win32-x64` / `mingw-w64-x86_64` アーカイブを使用します。

### 2.1 OS ターゲット (LLVM 主体)

これらのターゲットは `xllvm`（`clang` + `lld`）と `xsysroot`（`xmac`、`xios`、`xdroid`、`xohos`、`xwindows`）の組み合わせで提供されます。ビルド済みの `xgcc` は存在しません。

| ターゲット | `xllvm (all 6 hosts)` | `xgcc (all 6 hosts)` | Sysroot (`xsysroot`) |
| :--- | :---: | :---: | :--- |
| `aarch64-apple-darwin` / `x86_64-apple-darwin` | ✅ | — | `xmac` |
| `aarch64-apple-ios` / `*-apple-ios-sim` | ✅ | — | `xios` |
| `aarch64-linux-android` / `armv7-linux-androideabi` / `x86_64-linux-android` | ✅ | — | `xdroid` |
| `aarch64-unknown-linux-ohos` / `armv7-unknown-linux-ohos` / `x86_64-unknown-linux-ohos` | ✅ | — | `xohos` |
| `x86_64-pc-windows-msvc` / `aarch64-pc-windows-msvc` / `i686-pc-windows-msvc` | ✅ | — | `xwindows` |
| `x86_64-pc-windows-gnullvm` / `aarch64-pc-windows-gnullvm` | ✅ | — | `xwindows` (MinGW/UCRT) |
| `wasm32-unknown-unknown` / `wasm32-wasip1` / `wasm32-wasip2` | ✅ | — | 組み込み `wasm-ld` |

### 2.2 Windows MinGW-w64 (`*-pc-windows-gnu`)

| ターゲット | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `x86_64-pc-windows-gnu` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `i686-pc-windows-gnu` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `aarch64-pc-windows-gnu` | ✅ | — | — | — | — | — | — |

> `win-arm64` の `xPack*` は Windows Prism エミュレーション経由で `win32-x64` アーカイブを使用します。  
> `aarch64-pc-windows-gnu` 向けの GCC 自動ダウンロードはアップストリーム `xpack-dev-tools/mingw-w64-gcc-xpack#4` の対応待ちです。それまでの間は `--fallback` を有効にして `xllvm` を使用するか、`aarch64-pc-windows-gnullvm` をターゲットにしてください。

### 2.3 Linux GNU (`glibc`)

> `xllvm` では **`xlinux`** と組み合わせてください（全 6 ホストで `2.17` / `2.28` / `2.31` など任意の固定 `glibc` バージョンに対応）。ビルド済み `xgcc` アーカイブは独自の固定 glibc sysroot を同梱しています（`xlinux` の `--sysroot` を渡すことも可能です）。

| ターゲット | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `x86_64-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | messense | messense | — | — |
| `i686-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | messense | messense | — | — |
| `aarch64-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | messense | messense | Arm | Arm* |
| `armv7-unknown-linux-gnueabihf` | ✅ (+ `xlinux`) | gnu-cross | Arm | messense | messense | Arm | Arm* |
| `arm-unknown-linux-gnueabi` | ✅ (+ `xlinux`) | gnu-cross | — | messense | messense | — | — |
| `arm-unknown-linux-gnueabihf` | ✅ (+ `xlinux`) | gnu-cross | Arm | messense | messense | Arm | Arm* |
| `riscv64-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | — | — | — | — |
| `loongarch64-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | — | — | — | — |
| `powerpc64le-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | — | — | — | — |
| `s390x-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | — | — | — | — |

### 2.4 Linux `musl`

| ターゲット | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `x86_64-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | messense | messense | — | — |
| `i686-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | messense | messense | — | — |
| `aarch64-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | messense | messense | — | — |
| `armv7-unknown-linux-musleabihf` | ✅ (+ `xlinux`) | musl-cross | — | messense | messense | — | — |
| `arm-unknown-linux-musleabihf` | ✅ (+ `xlinux`) | musl-cross | — | messense | messense | — | — |
| `riscv64-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | — | — | — | — |
| `loongarch64-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | — | — | — | — |
| `powerpc64le-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | — | — | — | — |
| `s390x-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | — | — | — | — |

### 2.5 組み込みベアメタル

| ターゲット | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `arm-none-eabi` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `aarch64-none-elf` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `riscv-none-elf` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `xtensa-esp-elf` | — | Espressif | Espressif | Espressif | Espressif | Espressif | Espressif* |

> 標準のアップストリーム LLVM（`llvm-slim`）は Xtensa バックエンドを含まないため、`xtensa-esp-elf`（および Rust の `xtensa-esp32*-none-elf` トリプル）には `--backend gcc` または `--backend llvm --fallback` 経由で `xgcc` が必要です。

---

## 3. アップストリームプロバイダと固定バージョン

| バックエンド | ラベル | アップストリームリポジトリ / 取得元 | 固定バージョン | 対象範囲 |
| :--- | :--- | :--- | :--- | :--- |
| `xllvm` | `✅` | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim) / [`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) | `23.1.6` | 全 6 ホスト、すべての標準 LLVM ターゲット |
| `xgcc` | `xPack` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) | `15.2.0-2` | `x86_64`/`i686` Windows MinGW-w64 |
| `xgcc` | `xPack` | [`xpack-dev-tools/arm-none-eabi-gcc-xpack`](https://github.com/xpack-dev-tools/arm-none-eabi-gcc-xpack) | `14.2.1-1.1` | `arm-none-eabi` |
| `xgcc` | `xPack` | [`xpack-dev-tools/aarch64-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/aarch64-none-elf-gcc-xpack) | `14.2.1-1.1` | `aarch64-none-elf` |
| `xgcc` | `xPack` | [`xpack-dev-tools/riscv-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/riscv-none-elf-gcc-xpack) | `14.2.0-3` | `riscv-none-elf` |
| `xgcc` | `gnu-cross` | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross) | `20261001` | Linux `x86_64` ホスト → 10 種の Linux `glibc` ターゲット |
| `xgcc` | `musl-cross` | [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross) | `20261001` | Linux `x86_64` ホスト → 9 種の Linux `musl` ターゲット |
| `xgcc` | `messense` | [`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) | `v15.2.0` | macOS `arm64`/`x64` ホスト → 11 種の Linux `glibc`/`musl` ターゲット |
| `xgcc` | `Arm` | [Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads) | `15.2.rel1` | Windows `x64`/`arm64` & Linux `arm64` ホスト → ARM Linux `glibc` |
| `xgcc` | `Espressif` | [`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) | `16.2.0_20261109` | 全 6 ホスト → `xtensa-esp-elf` |
