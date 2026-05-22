/**
 * 统一 Swagger 定义中的命名规则
 * 将 internal_controller.XXX 统一转换为 controller.XXX
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/**
 * 标准化 $ref 引用
 * @param {string} ref - 原始引用
 *
 * 支持的转换模式：
 * 1. internal_controller.XXX → controller.XXX
 * 2. app-servicemesh-assetmanagement-backend_internal_model.XXX → model.XXX
 * 3. {project-name}_internal_{module}.XXX → {module}.XXX
 *
 * @returns {string} 标准化后的引用
 */
function normalizeRef(ref) {
  if (typeof ref !== 'string')
    return ref

  // 规则1: 去除项目名前缀 + internal_ 前缀
  // 匹配: {any-prefix}_internal_{module}.{Type}
  // 转换: {module}.{Type}
  let normalized = ref.replace(/[\w-]+_internal_(\w+)\./g, '$1.')

  // 规则2: 去除单独的 internal_ 前缀（兜底规则）
  // 匹配: internal_{module}.{Type}
  // 转换: {module}.{Type}
  normalized = normalized.replace(/internal_(\w+)\./g, '$1.')

  return normalized
}

/**
 * 递归处理对象中的所有 $ref
 * @param {any} obj - 要处理的对象
 * @returns {any} 处理后的对象
 */
function normalizeRefs(obj) {
  if (Array.isArray(obj)) {
    return obj.map(item => normalizeRefs(item))
  }

  if (obj && typeof obj === 'object') {
    const normalized = {}

    for (const key in obj) {
      if (key === '$ref' && typeof obj[key] === 'string') {
        // 处理 $ref 字段
        normalized[key] = normalizeRef(obj[key])
      }
      else {
        // 递归处理嵌套对象
        normalized[key] = normalizeRefs(obj[key])
      }
    }

    return normalized
  }

  return obj
}

/**
 * 标准化 definitions 的 key
 * @param {object} definitions - 定义对象
 * @returns {object} 标准化后的定义对象
 */
function normalizeDefinitionKeys(definitions) {
  if (!definitions || typeof definitions !== 'object')
    return definitions

  const normalized = {}

  for (const key in definitions) {
    let newKey = key

    // 规则1: 去除项目名前缀 + internal_ 前缀
    // app-servicemesh-assetmanagement-backend_internal_model.XXX → model.XXX
    newKey = newKey.replace(/^[\w-]+_internal_(\w+)\./, '$1.')

    // 规则2: 去除单独的 internal_ 前缀（兜底规则）
    // internal_controller.XXX → controller.XXX
    newKey = newKey.replace(/^internal_(\w+)\./, '$1.')

    normalized[newKey] = definitions[key]
  }

  return normalized
}

/**
 * 主函数：标准化 Swagger JSON
 * @param {string} inputUrl - Swagger JSON URL 或文件路径
 * @param {string} outputPath - 输出文件路径
 */
async function normalizeSwagger(inputUrl, outputPath) {
  try {
    console.log('📥 正在获取 Swagger 文档...')

    let swaggerData

    // 判断是 URL 还是文件路径
    if (inputUrl.startsWith('http://') || inputUrl.startsWith('https://')) {
      // 从 URL 获取
      const response = await fetch(inputUrl)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      swaggerData = await response.json()
    }
    else {
      // 从文件读取
      const content = fs.readFileSync(inputUrl, 'utf-8')
      swaggerData = JSON.parse(content)
    }

    console.log('🔄 正在标准化命名规则...')

    // 1. 标准化 definitions 的 key
    if (swaggerData.definitions) {
      swaggerData.definitions = normalizeDefinitionKeys(swaggerData.definitions)
    }

    // 2. 递归处理所有 $ref 引用
    swaggerData = normalizeRefs(swaggerData)

    // 3. 写入输出文件
    const outputDir = path.dirname(outputPath)
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true })
    }

    fs.writeFileSync(outputPath, JSON.stringify(swaggerData, null, 2), 'utf-8')

    console.log(`✅ 已生成标准化的 Swagger 文档: ${outputPath}`)
    console.log(`   转换规则:`)
    console.log(`   - internal_controller.* → controller.*`)
    console.log(`   - {project}_internal_model.* → model.*`)
    console.log(`   - 去除所有项目名和 internal_ 前缀`)
  }
  catch (error) {
    console.error('❌ 处理失败:', error.message)
    throw error
  }
}

// 命令行调用
const args = process.argv.slice(2)
const inputUrl = args[0] || 'http://43.154.96.17:30448/swagger/doc.json'
const outputPath = args[1] || path.join(__dirname, '../.cache/swagger-normalized.json')

normalizeSwagger(inputUrl, outputPath)
  .then(() => {
    console.log('🎉 处理完成')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 处理失败:', error)
    process.exit(1)
  })
