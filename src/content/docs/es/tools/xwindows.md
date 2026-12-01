---
title: "xwindows"
description: "Gestor unificado de sysroots para Windows MSVC CRT + Windows SDK y MinGW/UCRT."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xwindows/README.md"
---

> **Fuente:** [`cross-toolchains/xsysroot/crates/xwindows/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xwindows/README.md)
**Compilación cruzada hacia Windows (MSVC y MinGW/UCRT) desde cualquier lugar.**

CLI y biblioteca en Rust puro que descarga y despliega sysroots mínimos de Windows MSVC CRT + Windows SDK (adaptado de [`Jake-Shadle/xwin`](https://github.com/Jake-Shadle/xwin)) **y** sysroots mínimos de MinGW / UCRT desde [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) upstream mediante HTTP `Range` —
sin máquina Windows, sin instalador de Visual Studio, sin Docker y sin redistribuir nada.

```console
$ xwindows splat --target x86_64-pc-windows-msvc --accept-license
$ ~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang -o hello.exe hello.c
$ file hello.exe
hello.exe: PE32+ executable (console) x86-64, for MS Windows

$ xwindows splat --target aarch64-pc-windows-gnullvm
$ ~/.cache/xwindows/splat/aarch64-pc-windows-gnullvm/bin/aarch64-pc-windows-gnullvm-clang -o hello_arm64.exe hello.c
$ file hello_arm64.exe
hello_arm64.exe: PE32+ executable (console) Aarch64, for MS Windows
```

_Tanto **MSVC** (`*-pc-windows-msvc`) como **MinGW / UCRT** (`*-pc-windows-gnullvm` / `*-pc-windows-gnu`) en una única herramienta Rust autocontenida._

---

`xwindows` unifica ambas ABIs de compilación cruzada para Windows bajo el mismo flujo de trabajo de `xsysroot`:

| ABI | destinos | origen upstream | aviso de licencia |
| :--- | :--- | :--- | :---: |
| **MSVC** | `x86_64`, `aarch64`, `i686` (`*-pc-windows-msvc`) | Manifiesto de Microsoft Visual Studio Build Tools (adaptado de [`xwin`](https://github.com/Jake-Shadle/xwin)) | `--accept-license` |
| **MinGW / UCRT** | `x86_64`, `aarch64`, `i686`, `armv7` (`*-pc-windows-gnullvm` / `-gnu`) | [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) (solo sysroot por HTTP `Range`) | código abierto |

Dado que cada máquina descarga directamente desde el CDN de Microsoft o GitHub Releases, `xwindows` nunca aloja ni redistribuye archivos de SDK de terceros.

## 📦 Instalación

### Desde binario

```sh
cargo binstall xwindows
```

### Desde tarball

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xsysroot/releases):

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xwindows-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xwindows --locked
cargo install xwindows
```

Para compilar y enlazar con los wrappers generados, solo necesitas LLVM `clang` y `lld` (`lld-link` / `ld.lld`) en tu `PATH` (o gestionados mediante [`xllvm`](https://crates.io/crates/xllvm)).

## 🚀 Uso

```sh
# Listar todos los destinos de Windows compatibles (MSVC + MinGW/UCRT)
xwindows list

# Desplegar Windows x86_64 MSVC CRT + Windows SDK (aviso interactivo de licencia)
xwindows splat --target x86_64-pc-windows-msvc

# Comando único para CI con MSVC (o define XWINDOWS_ACCEPT_LICENSE=1)
xwindows splat --target aarch64-pc-windows-msvc --accept-license

# Desplegar sysroot mínimo MinGW / UCRT mediante HTTP Range (no requiere aceptar licencia)
xwindows splat --target x86_64-pc-windows-gnullvm
xwindows splat --target aarch64-pc-windows-gnullvm

# Combinar con LLVM gestionado de Capa 2 (`xllvm`)
xwindows splat --target x86_64-pc-windows-msvc --accept-license --clang "$(xllvm path --managed)"

# Pre-descargar paquetes en ~/.cache/xwindows sin desplegar
xwindows download --target x86_64-pc-windows-gnullvm
```

### Opciones (`xwindows splat`)

| flag | descripción | valor por defecto |
| :--- | :--- | :--- |
| `-t, --target <TRIPLE>` | Tripleta de destino (`x86_64-pc-windows-msvc`, `aarch64-pc-windows-gnullvm`, …) | `x86_64-pc-windows-msvc` |
| `--output <DIR>` | Directorio de destino para el sysroot y los wrappers en `bin/` | `<cache-dir>/splat/<target>` |
| `--cache-dir <DIR>` | Directorio raíz de caché | `~/.cache/xwindows` |
| `--clang <PATH>` | Binario explícito de LLVM `clang` para respaldar los wrappers generados | autodescubierto |
| `--accept-license` | Aceptar la licencia de Microsoft para MSVC (`XWINDOWS_ACCEPT_LICENSE=1`) | aviso interactivo en TTY |
| `--sdk-version <VER>` | Versión específica del Windows SDK (MSVC) | última disponible |
| `--crt-version <VER>` | Versión específica del CRT de MSVC (MSVC) | última disponible |
| `--include-atl` | Incluir cabeceras y bibliotecas de Active Template Library (MSVC) | `false` |
| `--use-winsysroot-style` | Usar el diseño `clang-cl /winsysroot` (MSVC) | `false` |
| `--mingw-release <TAG>` | Etiqueta de lanzamiento de `mstorsjo/llvm-mingw` upstream (MinGW) | `20261117` |
| `--crt <ucrt\|msvcrt>` | Variante del entorno de ejecución C de MinGW | `ucrt` |
| `-v, --verbose` | Imprimir las rutas resueltas del sysroot y los wrappers tras desplegar | `false` |

### Estructura de salida

```text
~/.cache/xwindows/
├── msvc/                                               # manifiestos y paquetes de Microsoft VS en caché
├── dl/
│   └── llvm-mingw-<release>-ucrt-<arch>-sysroot.zip    # caché de mini-zip por HTTP Range
└── splat/
    ├── x86_64-pc-windows-msvc/
    │   ├── crt/                                        # cabeceras y bibliotecas CRT de MSVC
    │   ├── sdk/                                        # Windows SDK (ucrt / um / shared)
    │   └── bin/
    │       ├── x86_64-pc-windows-msvc-clang
    │       ├── x86_64-pc-windows-msvc-clang++
    │       ├── x86_64-pc-windows-msvc-clang-cl
    │       └── x86_64-pc-windows-msvc-lld-link
    └── x86_64-pc-windows-gnullvm/
        ├── sysroot/                                    # cabeceras, libs, libc++ y builtins de MinGW-w64 UCRT
        └── bin/
            ├── x86_64-pc-windows-gnullvm-clang
            └── x86_64-pc-windows-gnullvm-clang++
```

## 🛠 Compilación cruzada

### C / C++ (MSVC y MinGW)

```sh
# MSVC
~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang -o hello.exe hello.c
~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang++ -o app.exe main.cpp

# MinGW / UCRT
~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang -o hello.exe hello.c
~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang++ -o app.exe main.cpp
```

### Cargo / Rust

```sh
# Windows MSVC
rustup target add x86_64-pc-windows-msvc
export CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER=~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-lld-link
export CC_x86_64_pc_windows_msvc=~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang-cl
cargo build --target x86_64-pc-windows-msvc --release

# Windows MinGW / UCRT (gnullvm)
rustup target add x86_64-pc-windows-gnullvm
export CARGO_TARGET_X86_64_PC_WINDOWS_GNULLVM_LINKER=~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang
export CC_x86_64_pc_windows_gnullvm=~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang
cargo build --target x86_64-pc-windows-gnullvm --release
```

## 🦀 Biblioteca

```sh
cargo add xwindows --no-default-features
```

```toml
[dependencies]
xwindows = { version = "0.1", default-features = false }
```

```rust
use xwindows::splat::{self, SplatOptions};
use xwindows::target::WindowsTarget;

let target = WindowsTarget::parse("x86_64-pc-windows-gnullvm")?;
let opts = SplatOptions::for_target(target);
splat::run_splat(&opts)?;
```

## ⚖️ Licencia y aspectos legales

La _herramienta_ `xwindows` tiene licencia dual bajo [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) o [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT), a tu elección.

El motor de descarga, desempaquetado y despliegue del CRT de MSVC y del Windows SDK en `src/msvc/` está adaptado de [**Jake-Shadle/xwin**](https://github.com/Jake-Shadle/xwin) (con licencia dual bajo Apache-2.0 OR MIT).

Los archivos del CRT de Microsoft y del Windows SDK descargados para destinos `*-pc-windows-msvc` están sujetos a la [licencia de Visual Studio / Windows SDK](https://go.microsoft.com/fwlink/?LinkId=2086102) de Microsoft. Los sysroots MinGW/UCRT se obtienen directamente desde [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) upstream bajo sus licencias de código abierto. `xwindows` **no** aloja, replica ni redistribuye archivos de SDK de terceros.

Este proyecto no está afiliado ni respaldado por Microsoft Corporation.
