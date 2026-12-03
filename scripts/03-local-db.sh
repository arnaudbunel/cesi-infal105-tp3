#!/usr/bin/env bash
set -euo pipefail
kubectl apply -f k8s/etudiants/00-namespace.yaml
: "${TASKFLOW_DB_PASSWORD:?Définir TASKFLOW_DB_PASSWORD avec un mot de passe de TP}"
kubectl -n taskflow create secret generic taskflow-db-credentials \
 --from-literal=password="$TASKFLOW_DB_PASSWORD" \
 --dry-run=client -o yaml | kubectl apply -f -
kubectl -n taskflow create configmap taskflow-db-init \
 --from-file=01-init.sql=sql/01-init.sql \
 --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -f k8s/etudiants/10-db.yaml
kubectl rollout status deployment/taskflow-db -n taskflow --timeout=180s
