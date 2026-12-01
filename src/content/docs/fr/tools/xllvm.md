---
title: "xllvm"
description: "Gestionnaire de chaîne d'outils LLVM portable multi-cibles (clang + lld + binutils)."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/crates/xllvm/README.md"
---

> **Source :** [`cross-toolchains/xcompiler/crates/xllvm/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/crates/xllvm/README.md)
**Gestionnaire LLVM slim portable (`clang` + `lld` + binutils) pour la compilation croisée sans Docker.**

Détecte automatiquement un LLVM hôte sain (en ignorant Apple Clang sans `lld`) ou télécharge des builds LLVM minimaux à version épinglée depuis [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim).

---

## 📦 Installation

### Depuis un binaire

```sh
cargo binstall xllvm
```

### Depuis une archive tar

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xcompiler/releases), ou extrayez-la directement :

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xllvm-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xllvm --locked
cargo install xllvm
```

## 🚀 Utilisation

```sh
# Vérifier l'état du LLVM hôte et du LLVM géré
xllvm doctor

# Installer LLVM slim portable et ajouter clang/lld au PATH
xllvm install 23.1.6
eval "$(xllvm env --managed)"

# Compiler un programme C directement
clang hello.c -o hello

# Associer avec xsysroot (ex. xlinux / xdroid / xmac) pour la compilation croisée sans Docker
xlinux splat --target x86_64-unknown-linux-gnu --clang "$(xllvm path --managed)"
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang hello.c -o hello_linux
```

## Sources amont

| Source (`--source`) | Hôtes | Amont |
| :--- | :--- | :--- |
| `slim` (par défaut) | Linux / macOS / Windows (`x86_64` & `aarch64`) | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim/releases) |
| `kernel-org` | Linux (`x86_64` & `aarch64`) | [`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) |

## 🦀 Bibliothèque

```sh
cargo add xllvm --no-default-features
```

```toml
[dependencies]
xllvm = { version = "0.1", default-features = false }
```

```rust
use xllvm::InstallOptions;

let tc = xllvm::install_llvm(&InstallOptions::default())?;
println!("clang: {}", tc.clang.display());
```

## Licence

Double licence sous `MIT OR Apache-2.0`.
