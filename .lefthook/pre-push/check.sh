#!/bin/sh
# 串行短路链：前面的检查失败就不跑后面的，避免一次失败还全量检查
set -e
bun run ts-check
bun run lint
bun run doc:check
