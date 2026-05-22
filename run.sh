#!/usr/bin/env bash
set -euo pipefail

# 用法:
#   sh ./run.sh            # 本地打包上传，自动使用当前时间戳 YYYYMMDDHHmm 作为 TAG
#   sh ./run.sh 202603191906

TAG="${1:-$(date +%Y%m%d%H%M)}"

LOCAL_PROJECT_PATH="${LOCAL_PROJECT_PATH:-$(cd "$(dirname "$0")" && pwd)}"
REMOTE_HOST="${REMOTE_HOST:-43.154.96.17}"
REMOTE_USER="${REMOTE_USER:-root}"
REMOTE_PASS="${REMOTE_PASS:-Pg@319Lk6d}"
PROJECT_PATH="${PROJECT_PATH:-/root/app-servicemesh-assetmanagement-front}"
IMAGE="${IMAGE:-images-gmjk-tech.tencentcloudcr.com/web3/app-servicemesh-assetmanagement-front}"
DEPLOY_FILE="${DEPLOY_FILE:-/root/deployment/front.yaml}"
K8S_NAMESPACE="${K8S_NAMESPACE:-app-servicemesh-assetmanagement}"
K8S_DEPLOYMENT="${K8S_DEPLOYMENT:-assetmanagement-front}"
IMAGE_NAME="${IMAGE##*/}"

ARCHIVE_NAME="app-servicemesh-assetmanagement-front-${TAG}.tar.gz"
LOCAL_ARCHIVE="/tmp/${ARCHIVE_NAME}"
REMOTE_ARCHIVE="/tmp/${ARCHIVE_NAME}"

# 在 Git Bash / MSYS 环境下，避免 /root 这类远端路径被自动转换成本地 Windows 路径
MSYS2_ARG_CONV_EXCL='*'
MSYS_NO_PATHCONV=1

echo "==> Deploy start"
echo "TAG: ${TAG}"
echo "LOCAL_PROJECT_PATH: ${LOCAL_PROJECT_PATH}"
echo "REMOTE: ${REMOTE_USER}@${REMOTE_HOST}:${PROJECT_PATH}"

cd "${LOCAL_PROJECT_PATH}"

echo "==> Step 1/7: Pack local source"
tar -czf "${LOCAL_ARCHIVE}" \
  --exclude=".git" \
  --exclude=".idea" \
  --exclude=".vscode" \
  --exclude="contracts/safe-sign-typeddata/node_modules" \
  --exclude="**/node_modules" \
  --exclude=".DS_Store" \
  -C "${LOCAL_PROJECT_PATH}" .

echo "==> Step 2/7: Get local git commit info"
COMMIT_INFO="$(git log -1 --pretty=format:'%H%n%s%n%an%n%ar')"
COMMIT_ID="$(printf '%s\n' "${COMMIT_INFO}" | sed -n '1p')"
COMMIT_MSG="$(printf '%s\n' "${COMMIT_INFO}" | sed -n '2p')"
COMMIT_AUTHOR="$(printf '%s\n' "${COMMIT_INFO}" | sed -n '3p')"
COMMIT_TIME="$(printf '%s\n' "${COMMIT_INFO}" | sed -n '4p')"
COMMIT_SHORT="${COMMIT_ID:0:8}"

echo "==> Step 3/7: Upload package to remote server"
MSYS2_ARG_CONV_EXCL='*' MSYS_NO_PATHCONV=1 sshpass -p "${REMOTE_PASS}" scp -o StrictHostKeyChecking=no \
  "${LOCAL_ARCHIVE}" "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_ARCHIVE}"

echo "==> Step 4/7: Extract package on remote server"
MSYS2_ARG_CONV_EXCL='*' MSYS_NO_PATHCONV=1 sshpass -p "${REMOTE_PASS}" ssh -o StrictHostKeyChecking=no "${REMOTE_USER}@${REMOTE_HOST}" \
  "mkdir -p '${PROJECT_PATH}' && tar -xzf '${REMOTE_ARCHIVE}' -C '${PROJECT_PATH}' && rm -f '${REMOTE_ARCHIVE}'"

echo "==> Step 5/7: Build docker image on remote"
MSYS2_ARG_CONV_EXCL='*' MSYS_NO_PATHCONV=1 sshpass -p "${REMOTE_PASS}" ssh -o StrictHostKeyChecking=no "${REMOTE_USER}@${REMOTE_HOST}" \
  "cd '${PROJECT_PATH}' && docker build -t '${IMAGE}:${TAG}' ."

echo "==> Step 6/7: Push image and deploy on remote"
MSYS2_ARG_CONV_EXCL='*' MSYS_NO_PATHCONV=1 sshpass -p "${REMOTE_PASS}" ssh -o StrictHostKeyChecking=no "${REMOTE_USER}@${REMOTE_HOST}" \
  IMAGE="${IMAGE}" IMAGE_NAME="${IMAGE_NAME}" TAG="${TAG}" DEPLOY_FILE="${DEPLOY_FILE}" bash -s <<'REMOTE_EOF'
set -euo pipefail
docker push "${IMAGE}:${TAG}"

if [ -w "${DEPLOY_FILE}" ]; then
  sed -i "s|${IMAGE_NAME}:[0-9]\{12\}|${IMAGE_NAME}:${TAG}|g" "${DEPLOY_FILE}"
  kubectl apply -f "${DEPLOY_FILE}"
else
  sudo sed -i "s|${IMAGE_NAME}:[0-9]\{12\}|${IMAGE_NAME}:${TAG}|g" "${DEPLOY_FILE}"
  sudo kubectl apply -f "${DEPLOY_FILE}"
fi
REMOTE_EOF

echo "==> Step 7/7: Verify deployment"
POD_STATUS="$(MSYS2_ARG_CONV_EXCL='*' MSYS_NO_PATHCONV=1 sshpass -p "${REMOTE_PASS}" ssh -o StrictHostKeyChecking=no "${REMOTE_USER}@${REMOTE_HOST}" \
  "kubectl get pods -n '${K8S_NAMESPACE}' --no-headers" || true)"
DEPLOYED_IMAGE="$(MSYS2_ARG_CONV_EXCL='*' MSYS_NO_PATHCONV=1 sshpass -p "${REMOTE_PASS}" ssh -o StrictHostKeyChecking=no "${REMOTE_USER}@${REMOTE_HOST}" \
  "kubectl get deployment '${K8S_DEPLOYMENT}' -n '${K8S_NAMESPACE}' -o jsonpath='{.spec.template.spec.containers[0].image}'" || true)"

echo
echo "================ DEPLOYMENT SUMMARY ================"
echo "Tag: ${TAG}"
echo "Image: ${IMAGE}:${TAG}"
echo
echo "Commit ID: ${COMMIT_ID} (${COMMIT_SHORT})"
echo "Current Deployed Git Commit: ${COMMIT_ID} (${COMMIT_SHORT})"
echo "Commit Message: ${COMMIT_MSG}"
echo "Author: ${COMMIT_AUTHOR}"
echo "Commit Time: ${COMMIT_TIME}"
if [[ -n "${DEPLOYED_IMAGE}" ]]; then
  echo "Deployment Image In Cluster: ${DEPLOYED_IMAGE}"
fi
echo
echo "Pod Status (${K8S_NAMESPACE}):"
if [[ -n "${POD_STATUS}" ]]; then
  printf '%s\n' "${POD_STATUS}"
else
  echo "(no pods found)"
fi
echo "===================================================="
rm -f "${LOCAL_ARCHIVE}"

