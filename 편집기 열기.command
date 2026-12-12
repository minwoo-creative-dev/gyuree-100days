#!/bin/bash
# 더블클릭하면 초대장 편집기가 브라우저에서 열려요.
# 이 창(터미널)을 닫으면 편집기가 꺼져요.
cd "$(dirname "$0")" || exit 1
if ! command -v python3 >/dev/null 2>&1; then
  echo "편집기를 열려면 python3가 필요해요. Claude에게 도움을 요청해 주세요."
  read -r -p "엔터를 누르면 창이 닫혀요"
  exit 1
fi
exec python3 _editor/server.py
