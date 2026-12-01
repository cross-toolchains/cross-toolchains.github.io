---
title: "xios"
description: "Extractor de sysroot del SDK de iOS para dispositivo y simulador y wrapper de Clang."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xios/README.md"
---

> **Fuente:** [`cross-toolchains/xsysroot/crates/xios/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/README.md)
**Extrae y despliega sysroots mínimos del SDK de iOS para compilación cruzada.**

CLI en Rust puro que extrae `iPhoneOS.sdk` y `iPhoneSimulator.sdk` desde un archivo `Xcode.xip` proporcionado por el usuario o una instalación local `Xcode.app` —
sin herramientas externas `xar`/`pbzx`/`cpio` y sin redistribuir nada.

```console
$ xios splat
  iPhoneOS  [ 1s] █████████████████████████████████ 209.09 MiB/209.09 MiB  📦    splatted

$ ~/.cache/xios/splat/bin/aarch64-apple-ios-clang -c hello.c -o hello.o
$ file hello.o
hello.o: Mach-O 64-bit object arm64
```

---

A diferencia de `MacOSX.sdk` (que Apple distribuye sin autenticación mediante Command Line Tools para [`xmac`](https://crates.io/crates/xmac)), `iPhoneOS.sdk` y `iPhoneSimulator.sdk` se incluyen exclusivamente dentro de `Xcode.xip` / `Xcode.app`. **xios** analiza `Xcode.xip` (`xar -> pbzx -> cpio`) en Rust puro (o lee una `Xcode.app` local en macOS), extrae únicamente los SDKs portables de iOS en `~/.cache/xios/splat` y genera wrappers listos para usar de `clang` / `clang++` para dispositivo (`aarch64-apple-ios`) y simulador (`aarch64-apple-ios-sim`, `x86_64-apple-ios`).

## 📦 Instalación

### Desde binario

```sh
cargo binstall xios
```

### Desde tarball

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xsysroot/releases):

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xios-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xios --locked
cargo install xios
```

`xios` es un binario único autocontenido (Rust puro con `flate2` y `lzma-rs` — no requiere binarios de `xar`, `pbzx`, `cpio` ni `xz`). Para realizar compilación cruzada con los wrappers generados, solo necesitas LLVM `clang` y `lld` (`ld64.lld`) en tu `PATH`.

## 🚀 Uso

```sh
# En Linux / Windows / macOS: extraer directamente desde un Xcode.xip descargado
xios splat --from /path/to/Xcode.xip

# Extraer también iPhoneSimulator.sdk + wrappers del simulador
xios splat --from /path/to/Xcode.xip --simulator

# En macOS: detectar automáticamente /Applications/Xcode.app local
xios splat --simulator

# Personalizar el objetivo mínimo de despliegue de iOS y el directorio de salida
xios splat --from /path/to/Xcode.xip --min-ios 15.0 --output /opt/ios-sdk

# Imprimir la ruta detectada de Xcode Developer local (macOS)
xios detect
```

### Opciones (`xios splat`)

| flag | descripción | valor por defecto |
| :--- | :--- | :--- |
| `--from <PATH>` | Ruta al archivo `Xcode.xip` o directorio `Xcode.app` | autodetectar Xcode local (macOS) |
| `--output <DIR>` | Directorio de destino para los SDK extraídos y los wrappers en `bin/` | `~/.cache/xios/splat` |
| `--min-ios <VER>` | Objetivo mínimo de despliegue de iOS para los wrappers generados | `13.0` |
| `--simulator` | Extraer también `iPhoneSimulator.sdk` y los wrappers del simulador | `false` |
| `--clang <PATH>` | Binario explícito de LLVM `clang` para respaldar los wrappers generados | autodescubierto |
| `-v, --verbose` | Imprimir las rutas resueltas de SDK y wrappers tras desplegar | `false` |

### Estructura de salida

```text
~/.cache/xios/splat/
├── iPhoneOS.sdk/                                # SDK de dispositivo (cabeceras + stubs .tbd)
├── iPhoneSimulator.sdk/                         # SDK de simulador (cuando se indica --simulator)
└── bin/
    ├── aarch64-apple-ios-clang                  # wrappers de dispositivo (arm64)
    ├── aarch64-apple-ios-clang++
    ├── aarch64-apple-ios-sim-clang              # wrappers de simulador (arm64)
    ├── aarch64-apple-ios-sim-clang++
    ├── x86_64-apple-ios-clang                   # wrappers de simulador (x86_64)
    └── x86_64-apple-ios-clang++
```

## 🛠 Compilación cruzada

### Cargo / Rust

```sh
rustup target add aarch64-apple-ios

export SDKROOT=~/.cache/xios/splat/iPhoneOS.sdk
export IPHONEOS_DEPLOYMENT_TARGET=13.0
export CARGO_TARGET_AARCH64_APPLE_IOS_LINKER=~/.cache/xios/splat/bin/aarch64-apple-ios-clang
export CC_aarch64_apple_ios=~/.cache/xios/splat/bin/aarch64-apple-ios-clang
export CXX_aarch64_apple_ios=~/.cache/xios/splat/bin/aarch64-apple-ios-clang++

cargo build --target aarch64-apple-ios --release
```

O mediante [`xforge`](https://crates.io/crates/xforge):

```sh
xforge build --target aarch64-apple-ios --apple-sdk ~/.cache/xios/splat/iPhoneOS.sdk --release
```

## ⚙️ Cómo funciona

```text
Xcode.xip ──► xar (TOC zlib: Content) ──► pbzx (XZ en fragmentos) ──► cpio (ODC)
                                                                         │
                                       filtro: .../iPhoneOS*.sdk/**      ▼
                                               .../iPhoneSimulator*.sdk/**
                                                                         ▼
                                                            splat/iPhoneOS.sdk + bin/
```

## 📚 Qué hay en el SDK (y qué no)

`iPhoneOS.sdk` (e `iPhoneSimulator.sdk` cuando se pasa `--simulator`) contiene cabeceras C/Objective-C/C++, module maps y tablas de símbolos `.tbd` (Text-Based Stub) para todas las bibliotecas y frameworks del sistema de iOS (`UIKit`, `Foundation`, `CoreGraphics`, `Metal`, `Security`, etc.) — todo lo que LLVM `clang` + `ld64.lld` necesita para compilar y enlazar bibliotecas estáticas nativas de iOS (`.a`), frameworks dinámicos y ejecutables.

No incluido: la imagen de ejecución del simulador de iOS (para arrancar simuladores), `xcodebuild`, `codesign`, `actool`, `ibtool`, el compilador de Swift ni herramientas de empaquetado/firma `.ipa`. Para firma de código multiplataforma, consulta [`xsign`](https://crates.io/crates/xsign) / [`apple-codesign`](https://crates.io/crates/apple-codesign).

## 🦀 Biblioteca

```sh
cargo add xios --no-default-features
```

```toml
[dependencies]
xios = { version = "0.1", default-features = false }
```

```rust
use std::path::PathBuf;
use xios::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    from: Some(PathBuf::from("/path/to/Xcode.xip")),
    output_dir: splat::default_splat_dir(&cache_dir),
    min_ios: "16.0".to_string(),
    include_simulator: true,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Licencia y aspectos legales

La _herramienta_ `xios` tiene licencia dual bajo [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/LICENSE-APACHE) o [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/LICENSE-MIT), a tu elección.

`xios` **no** aloja, replica ni redistribuye archivos de Apple. Los usuarios proporcionan su propio archivo de Xcode sujeto al Contrato de Licencia de Xcode y los SDKs de Apple.

Este proyecto no está afiliado ni respaldado por Apple Inc.
