# INFAL105 – TP3 Kubernetes / TaskFlow

## Périmètre
Projet dérivé des sources TaskFlow du TP1 (Node.js/TypeScript, API REST, PostgreSQL).
Le TP principal exécute une base PostgreSQL dans Kind.

## Pré-requis
Docker Engine/Desktop opérationnel, kind, kubectl, curl, Bash et accès aux images publiques.
8 Go de RAM conseillés, environ 4 Go disponibles pour Docker.
Sous Windows : WSL2 + Docker Desktop, puis utiliser Bash dans WSL.

## Procédure obligatoire (depuis la racine)
1. `./scripts/01-prepare.sh`
2. `./scripts/02-build-load.sh 1.0.0`
3. `export TASKFLOW_DB_PASSWORD='mot-de-passe-de-TP-unique'` (ne pas committer)
4. `./scripts/03-local-db.sh`
5. Inspecter et adapter `k8s/etudiants/30-deployment.yaml` (mettre 2 réplicas).
6. `./scripts/04-deploy-api.sh`
7. `kubectl -n taskflow port-forward svc/taskflow-api 8080:80`
8. Dans un second terminal : `curl http://127.0.0.1:8080/health` et `/version` ; tester `/tasks`.
9. `kubectl -n taskflow scale deployment/taskflow-api --replicas=4`
10. Supprimer un Pod, observer le remplacement et consigner les résultats.
11. `./scripts/05-update.sh` puis `curl http://127.0.0.1:8080/version`.
12. `kubectl -n taskflow rollout undo deployment/taskflow-api` (optionnel).

## Architecture
- 1 cluster kind (1 control-plane + 2 workers sur le même hôte Docker)
- 1 Deployment API et Service ClusterIP
- 1 Deployment PostgreSQL pédagogique + PVC (ne simule PAS une architecture DB HA)
- 1 ConfigMap applicative, 1 Secret DB, 1 ConfigMap SQL
- Liveness /version et Readiness /health (ce dernier vérifie PostgreSQL)

## Sécurité et persistance
Le mode `DB_SSL_MODE=disable` n'est autorisé que pour la base locale de ce laboratoire.
Le mot de passe n'est pas stocké dans les manifestes ni dans le code source.
Les Secrets Kubernetes ne sont pas chiffrés au repos par défaut ; jamais de secret réel dans un TP local.


## Nettoyage
`./scripts/06-reset.sh` supprime le cluster Kind et ses données locales.

## Limites de validation
Les manifestes et scripts ont fait l'objet de contrôles statiques. Docker/Kind n'ont pas été exécutés ici.
