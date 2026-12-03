#!/usr/bin/env bash
set -euo pipefail
./scripts/02-build-load.sh 1.1.0
kubectl -n taskflow set image deployment/taskflow-api api=taskflow-api:1.1.0
kubectl -n taskflow rollout status deployment/taskflow-api --timeout=180s
kubectl -n taskflow rollout history deployment/taskflow-api
