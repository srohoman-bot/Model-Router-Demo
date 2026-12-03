#!/usr/bin/env bash
# router/daily-driver-demo.model-router.yaml を ~/.agents/model-routers/ にコピーする。
# GUI（Model Routers エディタ）で作った結果との比較用・やり直し用。
# 使い方: scripts/install-router.sh [--force]
set -euo pipefail

src="$(cd "$(dirname "$0")/../router" && pwd)/daily-driver-demo.model-router.yaml"
dest_dir="${HOME}/.agents/model-routers"
dest="${dest_dir}/daily-driver-demo.model-router.yaml"

mkdir -p "$dest_dir"

if [ -e "$dest" ] && [ "${1:-}" != "--force" ]; then
  echo "already exists: $dest" >&2
  echo "GUI で作ったルーターを上書きしたくない場合はそのままにして、上書きするなら --force を付けてください。" >&2
  exit 1
fi

cp -v "$src" "$dest"
echo "Installed. New or changed files are picked up within a few seconds."
echo "YAML の claude-sonnet-5.5 / claude-haiku-4.5 / claude-opus-5.5 は、自分のアカウントで使えるモデルに合わせてください。"
