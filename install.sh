#!/bin/sh
# Builds Pincher and puts the command in ~/.local/bin. From this folder, run:
#   sh install.sh
# Set PREFIX to put it somewhere else: PREFIX=/usr/local sh install.sh
#
# Pincher is written for one exact version of Blood. If you don't have it, this
# gets it with Blood's own installer, which checks the download. Any other
# version of Blood you use stays your default.
set -e
cd "$(dirname "$0")"
want=$(sed -n 's/.*toolchain: "\(.*\)".*/\1/p' package.blood)
blood="$HOME/.blood/toolchains/v$want/blood"
prefix="${PREFIX:-$HOME/.local}"

for tool in git curl clang; do
  command -v $tool >/dev/null || {
    echo "Pincher needs $tool. On Debian or Ubuntu: sudo apt install git curl clang lld" >&2
    exit 1
  }
done

if [ "$(uname)" = Linux ] && [ "$(clang -dumpversion | cut -d. -f1)" -lt 16 ]; then
  echo "Pincher needs Clang 16 or newer, and this is $(clang -dumpversion). See https://apt.llvm.org" >&2
  exit 1
fi

if [ ! -x "$blood" ]; then
  echo "Getting Blood $want"
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  curl -fsSL -o "$tmp/install.sh" "https://github.com/anomalyco/blood/raw/v$want/tools/install/install.sh"
  sh "$tmp/install.sh" --version "$want" --no-default
fi

echo "Building Pincher"
mkdir -p bin "$prefix/bin"
"$blood" pkg fetch
"$blood" build pincher.main -o bin/pincher
cp bin/pincher "$prefix/bin/pincher"

echo "Done: $prefix/bin/pincher"
case ":$PATH:" in
  *":$prefix/bin:"*) ;;
  *) echo "Add it to your PATH: export PATH=\"$prefix/bin:\$PATH\"" ;;
esac
