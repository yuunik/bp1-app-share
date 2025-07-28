/**
 * 数据格式化工具类
 */

export const getFullFilePath = (filePath: string) =>
  encodeURI(`${import.meta.env.VITE_API_URL}${filePath}`)
