---
title: "xdroid"
description: "Descargador de sysroot del NDK de Android con bibliotecas de ejecución LLVM por ABI y wrapper de Clang."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xdroid/README.md"
---

> **Fuente:** [`cross-toolchains/xsysroot/crates/xdroid/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/README.md)
**Compilación cruzada hacia Android desde cualquier lugar.**

Descarga y despliega sysroots mínimos del NDK de Android directamente desde el repositorio público de Google —
sin Android Studio, sin `sdkmanager`, sin Java y sin redistribuir nada.

```console
$ xdroid splat
Do you accept the license at https://developer.android.com/studio/terms (yes | no)?
yes
license accepted!
  Index   [ 1s] █████████████████████████████████   1.41 MiB/  1.41 MiB  📥  downloaded
  Sysroot [ 9s] █████████████████████████████████ 133.32 MiB/133.32 MiB  📦    splatted

$ ~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, ARM aarch64, dynamically linked, interpreter /system/bin/linker64
```

_Un sysroot del NDK de Android completo y enlazable en unos diez segundos — descargando solo **~47 MiB** en lugar de ~800 MiB._

---

[xwin](https://github.com/Jake-Shadle/xwin) hizo posible compilar para Windows desde CI en Linux/macOS, y [xmac](https://github.com/cross-toolchains/xmac) llevó el mismo modelo a macOS. **xdroid aplica la misma idea para Android**: Google distribuye archivos `.zip` independientes del NDK de Android desde `dl.google.com` **sin autenticación** y con soporte completo de HTTP `Range`. `xdroid` lee únicamente el Central Directory del ZIP remoto (~1.4 MiB), descarga **solo el rango de bytes de `sysroot/` de ~45 MiB** (omitiendo `lldb`, `clang`, Python y herramientas del host — **94% de ahorro de ancho de banda**), extrae el `sysroot/` portable en proceso y genera wrappers listos para usar de `clang` / `clang++` para las cuatro ABIs de Android.

| | descarga | requiere Android Studio | requiere `sdkmanager` / JDK |
| :--- | :--- | :---: | :---: |
| Android Studio + SDK Manager | ~2 GiB + JDK | ✅ sí | ✅ sí |
| NDK de Android completo `.zip` | ~800 MiB | ❌ no | ❌ no |
| **xdroid** (solo `sysroot/` por HTTP Range) | **~ 47 MiB** | **❌ no** | **❌ no** |

Dado que cada máquina descarga el archivo oficial del NDK directamente desde `dl.google.com`, `xdroid` nunca aloja ni redistribuye archivos de Google. Los usuarios aceptan el Contrato de Licencia del SDK de Android de Google (`--accept-license`) antes de descargar.

## 📦 Instalación

### Desde binario

```sh
cargo binstall xdroid
```

### Desde tarball

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xsysroot/releases):

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xdroid-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xdroid --locked
cargo install xdroid
```

`xdroid` es un binario único autocontenido (Rust puro con `ureq` + `zip` — no requiere `curl` ni `unzip`). Para realizar compilación cruzada con los wrappers generados, solo necesitas LLVM `clang` y `lld` en tu `PATH`.

## 🚀 Uso

```sh
# Interactivo: pide aceptar la licencia del SDK de Android y despliega en ~/.cache/xdroid/splat
xdroid splat

# Comando único para CI (o define XDROID_ACCEPT_LICENSE=1)
xdroid splat --accept-license

# Fijar versión del NDK, nivel de API de Android y directorio de salida personalizado
xdroid splat --accept-license --ndk r27c --api 24 --output /opt/android-sysroot

# Pre-descargar solo el archivo sysroot de ~47 MiB en ~/.cache/xdroid/dl (p. ej. para caché de capas Docker)
xdroid download --accept-license

# Listar las versiones conocidas del NDK y las URLs oficiales de descarga de Google
xdroid list
```

### Opciones (`xdroid splat`)

| flag | descripción | valor por defecto |
| :--- | :--- | :--- |
| `--accept-license` | Aceptar el Contrato de Licencia del SDK de Android (también `XDROID_ACCEPT_LICENSE=1`) | aviso interactivo en TTY |
| `--ndk <VERSION>` | Etiqueta oficial de lanzamiento del NDK de Android | `r27c` |
| `--api <LEVEL>` | Nivel mínimo de API de Android para los shims de compilador generados | `24` |
| `--output <DIR>` | Directorio de destino para `sysroot/` y los wrappers en `bin/` | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | Directorio raíz de caché (los mini-archivos descargados van a `<cache-dir>/dl`) | `~/.cache/xdroid` |
| `--clang <PATH>` | Binario explícito de LLVM `clang` para respaldar los wrappers generados | autodescubierto |
| `-v, --verbose` | Imprimir las rutas resueltas de `sysroot/` y `bin/` tras desplegar | `false` |

### Estructura de salida

```text
~/.cache/xdroid/
├── dl/
│   └── android-ndk-r27c-<host>-sysroot.zip      # porción sysroot en caché (~47 MiB)
└── splat/                                       # directorio --output por defecto
    ├── sysroot/
    │   └── usr/
    │       ├── include/                         # cabeceras Bionic C, POSIX, Android y C++
    │       └── lib/
    │           ├── aarch64-linux-android/       # stubs .so API 21–35, crt*.o, libc++
    │           ├── arm-linux-androideabi/
    │           ├── i686-linux-android/
    │           └── x86_64-linux-android/
    └── bin/
        ├── aarch64-linux-android24-clang        # wrappers clang/clang++ para las 4 ABIs
        ├── aarch64-linux-android24-clang++
        ├── armv7a-linux-androideabi24-clang
        ├── armv7a-linux-androideabi24-clang++
        ├── i686-linux-android24-clang
        ├── i686-linux-android24-clang++
        ├── x86_64-linux-android24-clang
        └── x86_64-linux-android24-clang++
```

## 🛠 Compilación cruzada

### C / C++ (shell, Make, Ninja)

```sh
~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang -o hello hello.c
~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++ -shared -fPIC -o libfoo.so foo.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-linux-android

export CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang
export CC_aarch64_linux_android=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang
export CXX_aarch64_linux_android=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++

cargo build --target aarch64-linux-android --release
```

O sin configuración adicional mediante [`xforge`](https://crates.io/crates/xforge):

```sh
xforge build --target aarch64-linux-android --accept-android-license --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=Android \
  -DCMAKE_SYSTEM_VERSION=24 \
  -DCMAKE_ANDROID_ARCH_ABI=arm64-v8a \
  -DCMAKE_SYSROOT=~/.cache/xdroid/splat/sysroot \
  -DCMAKE_C_COMPILER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++
cmake --build build
```

### Go (CGO)

```sh
CGO_ENABLED=1 GOOS=android GOARCH=arm64 \
  CC=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang \
  go build -o hello .
```

## ⚙️ Cómo funciona

```text
dl.google.com ──► HEAD android-ndk-r27c-<host>.zip        (content-length: ~797 MiB)
                        │
                        ▼
                  Range: últimos 64 KiB + Central Directory (~1.4 MiB)
                        │  filtro: */toolchains/llvm/prebuilt/*/sysroot/*
                        ▼
                  Range: tramo de bytes coalescido de sysroot (~45.2 MiB, 1 petición)
                        │
                        ▼
                  reensamblar mini .zip válido en dl/ ──► extracción zip en proceso ──► splat/sysroot/
```

En lugar de descargar todo el archivo NDK de ~800 MiB (cuya mayor parte es un toolchain LLVM/LLDB/Python del host), `xdroid` analiza el End of Central Directory y el Central Directory del ZIP remoto mediante HTTP `Range`, agrupa todos los tramos de entrada coincidentes con `sysroot/` en una única petición HTTP `Range`, reescribe un mini `.zip` independiente en `<cache-dir>/dl/` y lo extrae directamente en proceso usando el crate `zip`.

## 📚 Qué hay en el sysroot (y qué no)

El `sysroot/` extraído contiene todo lo necesario para compilar y enlazar ejecutables ELF nativos de Android y bibliotecas JNI `.so` para `aarch64`, `armv7a`, `i686` y `x86_64`:
- Cabeceras Bionic C/POSIX, cabeceras UAPI del kernel de Linux y cabeceras del NDK de Android (`<android/log.h>`, `<vulkan/vulkan.h>`, OpenGL ES, etc.)
- Stubs de enlace `.so` por nivel de API (`libc.so`, `libm.so`, `libdl.so`, `liblog.so`, `libz.so`, `libandroid.so`, etc.)
- Objetos de arranque `crtbegin_*.o` / `crtend_*.o` y `libc++` (`libc++_shared.so`, `libc++_static.a`)

No incluido (no forma parte de la compilación cruzada nativa): Android Studio, `sdkmanager`, `adb`, `d8`, Gradle, Java/JDK ni herramientas de empaquetado `.apk`/`.aab`.

## 🦀 Biblioteca

```sh
cargo add xdroid --no-default-features
```

```toml
[dependencies]
xdroid = { version = "0.1", default-features = false }
```

```rust
use xdroid::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    ndk_version: "r27c".to_string(),
    api_level: 24,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    accept_license: true,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Licencia y aspectos legales

La _herramienta_ `xdroid` tiene licencia dual bajo [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/LICENSE-APACHE) o [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/LICENSE-MIT), a tu elección.

El sysroot del NDK que descarga pertenece a Google y está sujeto al [Contrato de Licencia del Kit de Desarrollo de Software de Android](https://developer.android.com/studio/terms) de Google. `xdroid` **no** aloja, replica ni redistribuye archivos de Google o Android — ejecuta `xdroid` directamente en tu entorno local o trabajo de CI en lugar de hacer commit o redistribuir el sysroot extraído. `xdroid` solo se comunica con `dl.google.com`.

Este proyecto no está afiliado ni respaldado por Google LLC.
