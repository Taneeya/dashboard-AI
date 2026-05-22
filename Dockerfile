# 构建前端 -- 需要修改的地方
FROM node:24.0.2 AS build-stage

# 工作目录
WORKDIR /app

# 配置 npm 国内源（已优化，保留）
#RUN npm config set registry https://registry.npmmirror.com

# 安装 pnpm (指定版本以匹配lockfile)
RUN npm install -g pnpm@9

# 先拷贝依赖配置文件
COPY package.json pnpm-lock.yaml ./

# 安装依赖（在容器内重新安装，确保 native binding 正确）
RUN pnpm install --no-frozen-lockfile

# 然后拷贝源代码
COPY . ./

# 构建项目（跳过类型检查以加快构建速度）
RUN pnpm vite build

# 清理缓存
RUN rm -rf /root/.npm /root/.pnpm-store /tmp/*

# 生产阶段
FROM nginx:1.27.5-alpine

# 设置时区
ENV TZ=Asia/Shanghai

# 复制构建阶段的文件 -- 需要修改的地方
COPY --from=build-stage /app/dist /usr/share/nginx/html

# 添加配置文件
COPY ./nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 容器启动命令
CMD ["nginx", "-g", "daemon off;"]


