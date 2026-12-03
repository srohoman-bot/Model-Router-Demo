#!/usr/bin/env bash
# デモをやり直すために、daily-driver-demo ルーターを退避（バックアップ）する。
# 使い方: scripts/reset-router.sh
set -euo pipefail

dir="${HOME}/.agents/model-routers"
file="${dir}/daily-driver-demo.model-router.yaml"

if [ ! -e "$file" ]; then
  echo "nothing to reset: $file does not exist"
  exit 0
fi

backup_dir="${HOME}/.agents/model-routers-backup"
mkdir -p "$backup_dir"
mv -v "$file" "${backup_dir}/daily-driver-demo.$(date +%Y%m%d-%H%M%S).model-router.yaml"
echo "Moved. ルーターが 0 件の状態から、フォームで作り直せます。"
