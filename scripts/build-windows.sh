#!/bin/bash
set -euo pipefail

# Local cross-build. CI uses the Linux QDK binaries directly.
: "${QDK_PATH:?Path to usr/share/QDK from the pinned QDK archive}"
root="$(cd -- "$(dirname -- "$0")/.." && pwd)"
stage="$(mktemp -d)"
cd "$stage"
mkdir dist
sed \
  -e 's@/usr/bin/rsync --exclude=.svn \$opts @/bin/cp -a @' \
  -e 's@/bin/tar -cvzf @/bin/tar --owner=0 --group=0 --mode=755 -cvzf @' \
  -e 's@^[[:space:]]*qpkg_encrypt \$QDK_QPKG_FILE@        node "$IPB_CHECKSUM" "$QDK_QPKG_FILE" || exit 1@' \
  "$QDK_PATH/bin/qbuild" > qbuild
export QDK_PATH
export IPB_CHECKSUM="$(cygpath -w "$root/scripts/qpkg-checksum.js")"
cp -R "$root/build/iCloudPhotosBackup" .
bash ./qbuild --root "$stage/iCloudPhotosBackup" --build-arch x86_64 --build-dir "$stage/dist"
mkdir -p "$root/dist"
for package in dist/*.qpkg; do
  node "$(cygpath -w "$root/scripts/inspect-qpkg.js")" "$package"
  name="$(basename "$package")"
  cp "$package" "$root/dist/$name"
  (cd "$root/dist" && sha256sum "$name" > "$name.sha256")
done
printf 'QDK build staged at %s\n' "$stage"
