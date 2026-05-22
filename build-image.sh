#!/bin/bash
# build-image.sh - 构建并推送前端 Docker 镜像到腾讯云仓库
# 用法: ./build-image.sh [TAG]
# 不提供 TAG 时自动生成时间戳 YYYYMMDDHHmm

set -e

# 配置
BUILD_SERVER="43.154.96.17"
BUILD_USER="root"
BUILD_PASS="Pg@319Lk6d"
REGISTRY="images-gmjk-tech.tencentcloudcr.com/web3/app-servicemesh-assetmanagement-front"
PROJECT_DIR="/root/app-servicemesh-assetmanagement-front"

# 参数：TAG
TAG=${1:-$(date +%Y%m%d%H%M)}

echo "==> Building with TAG: $TAG"

# Step 1: 打包源码 (排除 .git, node_modules 等)
echo "==> Packaging source code..."
cd "$(dirname "$0")"
tar --exclude='.git' \
    --exclude='.idea' \
    --exclude='node_modules' \
    --exclude='dist' \
    --exclude='*.log' \
    --exclude='.claude' \
    -czf /tmp/app-servicemesh-assetmanagement-front.tar.gz .

# Step 2: 上传到构建服务器
echo "==> Uploading to build server..."
sshpass -e scp -o StrictHostKeyChecking=no /tmp/app-servicemesh-assetmanagement-front.tar.gz ${BUILD_USER}@${BUILD_SERVER}:/tmp/

# Step 3: 在构建服务器解压并构建 Docker 镜像
echo "==> Building Docker image on build server..."
sshpass -e ssh -o StrictHostKeyChecking=no ${BUILD_USER}@${BUILD_SERVER} \
  "mkdir -p ${PROJECT_DIR} && rm -rf ${PROJECT_DIR}/* && tar -xzf /tmp/app-servicemesh-assetmanagement-front.tar.gz -C ${PROJECT_DIR} && \
   cd ${PROJECT_DIR} && \
   docker build -t ${REGISTRY}:${TAG} . && \
   docker push ${REGISTRY}:${TAG} && \
   echo 'BUILD COMPLETE' && \
   echo \"Image: ${REGISTRY}:${TAG}\""

echo "BUILD COMPLETE: ${REGISTRY}:${TAG}"
