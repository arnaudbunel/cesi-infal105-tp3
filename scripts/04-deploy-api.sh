#!/usr/bin/env bash
set -euo pipefail
kubectl apply -f k8s/etudiants/20-configmap.yaml
kubectl apply -f k8s/etudiants/30-deployment.yaml
kubectl apply -f k8s/etudiants/40-service.yaml
kubectl rollout status deployment/taskflow-api -n taskflow --timeout=180s
kubectl -n taskflow get deploy,pods,svc
