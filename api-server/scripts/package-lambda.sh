#!/bin/sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
API_DIR=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)
BUILD_ROOT="$API_DIR/.build"

mkdir -p "$BUILD_ROOT"
STAGE_DIR=$(mktemp -d "$BUILD_ROOT/lambda.XXXXXX")
ARCHIVE="$BUILD_ROOT/ezdeploy-api.zip"

cleanup() {
  rm -rf "$STAGE_DIR"
}
trap cleanup EXIT INT TERM

cp "$API_DIR/package.json" "$API_DIR/package-lock.json" "$STAGE_DIR/"
cp "$API_DIR/app.js" "$API_DIR/lambda.js" "$STAGE_DIR/"
cp -R "$API_DIR/config" "$API_DIR/controllers" "$API_DIR/lib" "$STAGE_DIR/"
cp -R "$API_DIR/domain" "$STAGE_DIR/"
cp -R "$API_DIR/middleware" "$API_DIR/routes" "$API_DIR/services" "$STAGE_DIR/"

npm ci --omit=dev --ignore-scripts --no-audit --no-fund --prefix "$STAGE_DIR"
rm -f "$ARCHIVE"
(
  cd "$STAGE_DIR"
  zip -qr "$ARCHIVE" .
)
echo "$ARCHIVE"
