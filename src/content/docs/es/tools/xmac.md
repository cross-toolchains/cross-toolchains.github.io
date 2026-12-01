---
title: "xmac"
description: "Descargador de sysroot del SDK de macOS en Rust puro y wrapper de Clang desde el CDN público de Apple."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xmac/README.md"
---

> **Fuente:** [`cross-toolchains/xsysroot/crates/xmac/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/README.md)
**Compilación cruzada hacia macOS desde cualquier lugar.**

CLI en Rust puro que descarga y despliega sysroots mínimos `MacOSX.sdk` directamente desde el CDN público de actualizaciones de software de Apple —
sin Apple ID, sin Mac, sin Xcode, sin herramientas externas `xar`/`pbzx`/`cpio` y sin redistribuir nada.

```console
$ xmac splat
Do you accept the license at https://www.apple.com/legal/sla/ (yes | no)?
yes
license accepted!
  Catalog [ 3s] █████████████████████████████████   6.72 MiB/  6.72 MiB  📥  downloaded
  SDK     [ 6s] █████████████████████████████████ 626.58 MiB/626.58 MiB  📦    splatted

$ ~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang -o hello hello.c
$ file hello
hello: Mach-O 64-bit executable arm64
```

_Un `MacOSX.sdk` completo y enlazable en segundos — descargando solo **~56 MiB** en lugar de un archivo de Xcode de varios GiB._

---

[xwin](https://github.com/Jake-Shadle/xwin) hizo posible compilar para Windows desde CI en Linux/macOS, y [Jarred-Sumner/xmac](https://github.com/Jarred-Sumner/xmac) fue pionero en obtener `MacOSX.sdk` desde el CDN público de Apple. **Este `xmac` es una implementación en Rust autocontenida y de binario único**: obtiene el catálogo público de actualizaciones de software de Apple (`swscan.apple.com`), descarga únicamente el subpaquete independiente `CLTools_macOS*_SDK.pkg` de **~56 MiB sin autenticación**, desempaqueta las capas `xar -> pbzx -> cpio` de Apple completamente en proceso y genera wrappers listos para usar de `clang` / `clang++` para `arm64` y `x86_64`.

| | descarga | requiere Apple ID | requiere un Mac |
| :--- | :--- | :---: | :---: |
| Xcode `.xip` | 3 – 8 GiB | ✅ sí | ✅ sí |
| Command Line Tools `.dmg` | ~ 1 GiB | ✅ sí | ✅ sí |
| **xmac** (subpaquete SDK de CLT) | **~ 56 MiB** | **❌ no** | **❌ no** |

Dado que cada máquina descarga el paquete del SDK directamente desde el CDN público de Apple, `xmac` nunca aloja ni redistribuye archivos de Apple. Los usuarios aceptan el Contrato de Licencia de Software de Apple (`--accept-license`) antes de descargar.

## 📦 Instalación

### Desde binario

```sh
cargo binstall xmac
```

### Desde tarball

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xsysroot/releases):

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xmac-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xmac --locked
cargo install xmac
```

`xmac` es un binario único autocontenido (Rust puro con `ureq`, `flate2` y `lzma-rs` — no requiere binarios de Bun, `xz`, `xar`, `pbzx` ni `cpio`). Para realizar compilación cruzada con los wrappers generados, solo necesitas LLVM `clang` y `lld` (`ld64.lld`) en tu `PATH`.

## 🚀 Uso

```sh
# Interactivo: pide aceptar la licencia de Apple y despliega en ~/.cache/xmac/splat
xmac splat

# Comando único para CI (o define XMAC_ACCEPT_LICENSE=1)
xmac splat --accept-license

# Fijar un ID de producto específico del catálogo de Apple y un directorio de salida personalizado
xmac splat --accept-license --product 052-59890 --output /opt/mac-sdk

# Pre-descargar solo el .pkg del SDK de ~56 MiB en ~/.cache/xmac/dl
xmac download --accept-license

# Listar los paquetes CLTools macOS SDK disponibles en el catálogo público de Apple
xmac list
```

### Opciones (`xmac splat`)

| flag | descripción | valor por defecto |
| :--- | :--- | :--- |
| `--accept-license` | Aceptar el Contrato de Licencia de Software de Apple (también `XMAC_ACCEPT_LICENSE=1`) | aviso interactivo en TTY |
| `--product <ID>` | ID de producto específico del catálogo de actualizaciones de Apple | último disponible |
| `--output <DIR>` | Directorio de destino para `MacOSX.sdk` y los wrappers en `bin/` | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | Directorio raíz de caché (los archivos `.pkg` van a `<cache-dir>/dl`) | `~/.cache/xmac` |
| `--clang <PATH>` | Binario explícito de LLVM `clang` para respaldar los wrappers generados | autodescubierto |
| `-v, --verbose` | Imprimir las rutas resueltas de `MacOSX.sdk` y `bin/` tras desplegar | `false` |

### Estructura de salida

```text
~/.cache/xmac/
├── dl/
│   └── CLTools_<product>_macOSNMOS_SDK.pkg      # paquete del SDK de Apple en caché (~56 MiB)
└── splat/                                       # directorio --output por defecto
    ├── MacOSX.sdk/
    │   ├── SDKSettings.json
    │   ├── usr/include/                         # cabeceras C, POSIX, Darwin y libc++
    │   ├── usr/lib/                             # libSystem.tbd y bibliotecas stub del sistema
    │   └── System/Library/Frameworks/           # Cocoa, CoreFoundation, Metal, etc. (.tbd)
    └── bin/
        ├── aarch64-apple-darwin-clang           # wrappers clang/clang++ para arm64 y x86_64
        ├── aarch64-apple-darwin-clang++
        ├── x86_64-apple-darwin-clang
        └── x86_64-apple-darwin-clang++
```

## 🛠 Compilación cruzada

### C / C++ / Objective-C (shell, Make, Ninja)

```sh
~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang -framework CoreFoundation -o hello hello.c
~/.cache/xmac/splat/bin/x86_64-apple-darwin-clang++ -o app main.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-apple-darwin

export SDKROOT=~/.cache/xmac/splat/MacOSX.sdk
export CARGO_TARGET_AARCH64_APPLE_DARWIN_LINKER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang
export CC_aarch64_apple_darwin=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang
export CXX_aarch64_apple_darwin=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang++

cargo build --target aarch64-apple-darwin --release
```

O sin configuración adicional mediante [`xforge`](https://crates.io/crates/xforge):

```sh
xforge build --target aarch64-apple-darwin --accept-apple-license --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=Darwin \
  -DCMAKE_OSX_SYSROOT=~/.cache/xmac/splat/MacOSX.sdk \
  -DCMAKE_C_COMPILER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang++
cmake --build build
```

### Go (CGO)

```sh
CGO_ENABLED=1 GOOS=darwin GOARCH=arm64 \
  CC=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang \
  go build -o hello .
```

## ⚙️ Cómo funciona

```text
swscan.apple.com ──► catálogo público de actualizaciones (.sucatalog XML plist)
                        │  localizar el último CLTools_macOS*_SDK.pkg
                        ▼
swcdn.apple.com  ──► CLTools_macOS*_SDK.pkg           (~56 MiB, sin autenticación)
                        │
                        ▼
                     xar (TOC zlib) ──► pbzx (XZ en fragmentos) ──► cpio (ODC)
                                                                       │
                                                                       ▼
                                                            splat/MacOSX.sdk/ + bin/
```

`xmac` analiza las tres capas de contenedor de Apple (`xar`, `pbzx` y `cpio`) en Rust puro, volcando en streaming el árbol descomprimido `MacOSX*.sdk/` directamente al disco manteniendo intactos los enlaces simbólicos y los permisos.

## 📚 Qué hay en el SDK (y qué no)

`MacOSX.sdk` contiene cabeceras, module maps y tablas de símbolos `.tbd` (Text-Based Stub) para todas las bibliotecas y frameworks del sistema de macOS — todo lo que LLVM `clang` + `ld64.lld` necesita para compilar y enlazar ejecutables Mach-O completos y bibliotecas `.dylib` para `aarch64-apple-darwin` y `x86_64-apple-darwin`.

No incluido (herramientas exclusivas de macOS que no se distribuyen en el subpaquete del SDK): `codesign`, `xcodebuild`, `actool`, `ibtool` y el compilador de Swift. Para firma de código y notarización desde Linux/Windows, consulta [`xsign`](https://crates.io/crates/xsign) / [`apple-codesign`](https://crates.io/crates/apple-codesign).

## 🦀 Biblioteca

```sh
cargo add xmac --no-default-features
```

```toml
[dependencies]
xmac = { version = "0.1", default-features = false }
```

```rust
use xmac::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    product_id: None,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    accept_license: true,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Licencia y aspectos legales

La _herramienta_ `xmac` tiene licencia dual bajo [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/LICENSE-APACHE) o [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/LICENSE-MIT), a tu elección.

El SDK que descarga pertenece a Apple y está sujeto al [Contrato de Licencia de Software](https://www.apple.com/legal/sla/) de Apple. `xmac` **no** aloja, replica ni redistribuye archivos de Apple — ejecuta `xmac` directamente en tu entorno local o trabajo de CI en lugar de hacer commit o redistribuir el SDK extraído. `xmac` solo se comunica con `swscan.apple.com` y `swcdn.apple.com`.

Este proyecto no está afiliado ni respaldado por Apple Inc.
