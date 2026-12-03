#!/usr/bin/env bash
set -euo pipefail
for b in docker kind kubectl; do command -v "$b" >/dev/null || { echo "Outil manquant : $b"; exit 1; }; done
docker info >/dev/null
kind get clusters | grep -qx infal105 || kind create cluster --name infal105 --config kind-cluster.yaml
kubectl config use-context kind-infal105
kubectl get nodes
