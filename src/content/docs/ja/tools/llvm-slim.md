---
title: "llvm-slim"
description: "主要6ホストプラットフォーム向けの約26 MiB最小構成ポータブルマルチターゲットLLVMビルド。"
editUrl: "https://github.com/cross-toolchains/llvm-slim/edit/main/README.md"
---

> **ソース:** [`cross-toolchains/llvm-slim/README.md`](https://github.com/cross-toolchains/llvm-slim/blob/main/README.md)
**Linux、macOS、Windows 向けの最小構成・ポータブル・マルチターゲット LLVM（`clang` + `lld` + binutils）ビルド済みバイナリ。**

公式の LLVM CMake ディストリビューションフラグを使用してアップストリームの [llvm/llvm-project](https://github.com/llvm/llvm-project) から直接ビルドされています — `lldb` なし、`clangd` なし、静的 LLVM 開発ライブラリなし。

---

## 含まれる内容

各 `llvm-slim-<version>-<target>` アーカイブには、C、C++、Rust、Go を Linux、Windows MSVC、macOS、iOS、Android、OpenHarmony、WebAssembly 向けにクロスコンパイルするために必要な、strip 済みのランタイムツールのみが含まれています:

- **コンパイラ**: `clang`、`clang++`、`clang-cl`
- **リンカ**: `lld`、`ld.lld` (ELF)、`ld64.lld` (Mach-O)、`lld-link` (PE/COFF)、`wasm-ld` (Wasm)
- **Binutils**: `llvm-ar`、`llvm-ranlib`、`llvm-objcopy`、`llvm-strip`、`llvm-nm`、`llvm-lib`、`llvm-dlltool`、`llvm-rc`
- **ヘッダー**: `lib/clang/<major>/include` (`clang-resource-headers`)
- **有効化されたターゲット**: `X86`、`AArch64`、`ARM`、`RISCV`、`WebAssembly`

## サポートされているホスト

| ホストトリプル | アーカイブ形式 |
| :--- | :--- |
| `x86_64-unknown-linux-gnu` | `llvm-slim-<ver>-x86_64-unknown-linux-gnu.tar.xz` |
| `aarch64-unknown-linux-gnu` | `llvm-slim-<ver>-aarch64-unknown-linux-gnu.tar.xz` |
| `aarch64-apple-darwin` | `llvm-slim-<ver>-aarch64-apple-darwin.tar.xz` |
| `x86_64-apple-darwin` | `llvm-slim-<ver>-x86_64-apple-darwin.tar.xz` |
| `x86_64-pc-windows-msvc` | `llvm-slim-<ver>-x86_64-pc-windows-msvc.zip` |
| `aarch64-pc-windows-msvc` | `llvm-slim-<ver>-aarch64-pc-windows-msvc.zip` |

## 使い方

[`xllvm`](https://github.com/cross-toolchains/xcompiler) 経由での利用を推奨します:

```sh
xllvm install 23.1.6
```

または [Releases](https://github.com/cross-toolchains/llvm-slim/releases) から直接ダウンロードできます。

## ビルドのトリガー

`llvm-<version>` に一致するタグ（例: `llvm-23.1.6`）をプッシュするか、`workflow_dispatch` 経由で **Build llvm-slim** ワークフローを手動実行します。

## ライセンス

- 本リポジトリ内のビルドスクリプトおよびワークフローは `MIT OR Apache-2.0` のデュアルライセンスです。
- 配布される LLVM バイナリはアップストリームの [Apache-2.0 WITH LLVM-exception](https://llvm.org/LICENSE.txt) の下でライセンスされています。
