import type { ResType } from '@/types/common'
import type { ForumInfoType } from '@/types/forum'
import request from '@/utils/request.ts'

enum ForumAPI {
  GET_FORUM_INFO = '/forum/info',
}

// 获取贴文详情
export const getForumInfoApi = (forumId: string) => {
  // 以 form-data 方式发送请求
  const formData = new FormData()
  formData.append('forumId', forumId)
  return request<ResType<ForumInfoType>>({
    method: 'POST',
    url: ForumAPI.GET_FORUM_INFO,
    data: formData,
  })
}
