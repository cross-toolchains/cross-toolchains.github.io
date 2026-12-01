---
title: "xsysroot"
description: "Gestor de sysroots y SDKs de destino sin Docker para Linux, macOS, iOS, Android, OpenHarmony y Windows."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/README.md"
---

> **Fuente:** [`cross-toolchains/xsysroot/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/README.md)
**Sysroots de destino mínimos y herméticos para compilación cruzada — desde cualquier lugar.**

Monorrepositorio en Rust puro de herramientas en binario único para obtener sysroots de Android, macOS, iOS, Linux (`glibc` y `musl`), Windows (`msvc` y `mingw`) y OpenHarmony —
sin Docker, sin IDEs pesados y sin redistribuir nada.

---

## 🧰 Crates

| crate | destino | origen upstream | descarga típica |
| :--- | :--- | :--- | :---: |
| [**`xdroid`**](/es/tools/xdroid/) | Android (`aarch64`/`armv7a`/`i686`/`x86_64`) | Google NDK `.zip` (solo `sysroot/` por HTTP Range) | **~ 47 MiB** |
| [**`xmac`**](/es/tools/xmac/) | macOS (`arm64` / `x86_64`) | CDN público de CLT de Apple (`xar -> pbzx -> cpio`) | **~ 56 MiB** |
| [**`xios`**](/es/tools/xios/) | iOS / iOS Simulator (`arm64` / `x86_64`) | `Xcode.xip` / `Xcode.app` proporcionado por el usuario | local |
| [**`xlinux`**](/es/tools/xlinux/) | Linux (`glibc 2.28/2.31/2.36` y `musl`) | Debian `.deb` / Alpine `.apk` | **~ 9–11 MiB** |
| [**`xohos`**](/es/tools/xohos/) | OpenHarmony (`aarch64` / `armv7` / `x86_64`) | Espejo público del SDK de OpenHarmony | en streaming |
| [**`xwindows`**](/es/tools/xwindows/) | Windows (`msvc` y `gnullvm` / `gnu`) | Microsoft VS Build Tools (`xwin`) y `llvm-mingw` (HTTP Range) | **~ 27 MiB** (MinGW) |
| [**`xsysroot`**](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xsysroot) | CLI unificada y biblioteca fachada | Despacha todas las plataformas anteriores | — |

## 📦 Instalación

Instala la CLI unificada `xsysroot` (o cualquier crate individual: `xdroid`, `xmac`, `xios`, `xlinux`, `xohos`, `xwindows`).

### Desde binario

```sh
cargo binstall xsysroot
```

### Desde tarball

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xsysroot/releases):

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xsysroot-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xsysroot --locked
# o
cargo install xsysroot
```

## 🚀 Inicio rápido

```sh
# Listar todas las plataformas compatibles
xsysroot list

# Extraer (splat) un sysroot de destino
xsysroot splat android --accept-license
xsysroot splat macos   --accept-license
xsysroot splat linux   --target x86_64-unknown-linux-gnu.2.31
xsysroot splat ohos
xsysroot splat windows --target x86_64-pc-windows-msvc --accept-license
xsysroot splat windows --target x86_64-pc-windows-gnullvm
xsysroot splat ios     --from /path/to/Xcode.xip
```

## 🦀 Biblioteca

```sh
cargo add xsysroot --no-default-features
```

```toml
[dependencies]
xsysroot = { version = "0.1", default-features = false }
```

```rust
use xsysroot::xwindows::{splat::{self, SplatOptions}, target::WindowsTarget};

let target = WindowsTarget::parse("x86_64-pc-windows-gnullvm")?;
let opts = SplatOptions::for_target(target);
splat::run_splat(&opts)?;
```

## ⚖️ Licencia y aspectos legales

Todas las herramientas de este repositorio tienen licencia dual bajo [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) o [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT), a tu elección.

`xsysroot` **no** aloja, replica ni redistribuye archivos de SDK o NDK de terceros. Cada máquina descarga directamente desde los proveedores upstream bajo sus respectivos términos de licencia.
