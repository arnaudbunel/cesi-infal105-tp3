#!/usr/bin/env bash
set -euo pipefail
VERSION="${1:-1.0.0}"
[[ "$VERSION" == "1.0.0" || "$VERSION" == "1.1.0" ]] || { echo 'Version attendue : 1.0.0 ou 1.1.0'; exit 1; }
cp "versions/version-${VERSION}.ts" taskflow-api/src/version.ts
docker build -t "taskflow-api:${VERSION}" taskflow-api
kind load docker-image "taskflow-api:${VERSION}" --name infal105
