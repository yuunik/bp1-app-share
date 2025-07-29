import { Avatar, Button, Image, Input } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getForumInfoApi } from '@/apis/forumApi.ts'
// 评论
import Comment from '@/assets/icons/fi_message-square.svg'
// 收藏
import Favourite from '@/assets/icons/fi_star.svg'
// 喜欢
import Like from '@/assets/icons/Like.svg'
import { ForumInfoType } from '@/types/forum'
import { getFullFilePath } from '@/utils/dataFormattedUtil.ts'
import { getCommentTime } from '@/utils/dateUtil.ts'

const Forum = () => {
  const { id } = useParams()
  // 贴文信息
  const [forumInfo, setForumInfo] = useState<ForumInfoType>()
  // 定时器
  const timer = useRef<NodeJS.Timeout>(null)

  useEffect(() => {
    if (id == undefined) {
      return
    }

    // 获取贴文详情内容
    const getForumInfo = async () => {
      const {
        data: { code, data },
      } = await getForumInfoApi(id as string)
      if (code === 0) {
        // 保存贴文信息
        setForumInfo(data)
      }
    }
    // 获取贴文详情
    getForumInfo().then()
  }, [id])

  // 打开应用
  const handleOpenInApp = () => {
    const useAgent = navigator.userAgent.toLowerCase()
    // 是否为安卓设备
    const isAndroid = /android/i.test(useAgent)
    // 是否为ios设备
    const isIOS = /iphone|ipad|ipod/i.test(useAgent)
    // 尝试打开应用
    window.location.href = 'diagnostics://open'

    // 未安装应用时(超时未唤起), 则跳转到应用市场
    timer.current = setTimeout(() => {
      // 如果用户没跳出页面，大概率是点击了“取消”
      if (!document.hidden) {
        return
      }
      if (isIOS) {
        window.location.href = 'https://itunes.apple.com/cn/app/id6748522066'
      } else if (isAndroid) {
        // TODO: 安卓应用市场链接
        window.location.href = 'https://itunes.apple.com/cn/app/id6748522066'
      }
    }, 2000)

    return () => {
      // 清除定时器
      if (timer.current) {
        clearTimeout(timer.current)
      }
    }
  }

  return (
    <div className="w-full h-full flex-col-between">
      {/* 贴文内容 */}
      <main className="px-20 pt-8">
        <div className="flex-col-between gap-24">
          {/* 用户信息*/}
          <div className="flex gap-12">
            {/* 用户头像 */}
            <Avatar
              size={40}
              src={getFullFilePath(forumInfo?.userDto?.logo || '')}
            />
            {/* 用户昵称及发表贴文的时间 */}
            <div className="flex-col gap-4">
              {/* 用户昵称 */}
              <span>{forumInfo?.userDto?.name || '匿名用户'}</span>
              {/* 发表时间 */}
              <span>{getCommentTime(forumInfo?.createTime)}</span>
            </div>
          </div>
          {/* 用户发表的贴文 */}
          {forumInfo?.content && (
            <article>
              {/* 贴文标题 */}
              {forumInfo?.title && (
                <section>
                  <h1>{forumInfo?.title}</h1>
                </section>
              )}
              {/* 贴文内容 */}
              {forumInfo?.content && (
                <section>
                  <p>{forumInfo?.content}</p>
                </section>
              )}
              {/* 贴文图片 */}
              {forumInfo?.attachmentDtos &&
                forumInfo.attachmentDtos.length > 0 && (
                  <section className="w-full flex flex-col gap-12 mt-16">
                    {/* 第一行：1张图片 */}
                    {forumInfo.attachmentDtos.length >= 1 && (
                      <div
                        className="w-full h-257 bg-cover bg-center bg-no-repeat rounded-8"
                        style={{
                          backgroundImage: `url(${getFullFilePath(forumInfo.attachmentDtos[0].path)})`
                        }}
                      />
                    )}

                    {/* 第二行：2张图片 */}
                    {forumInfo.attachmentDtos.length >= 2 && (
                      <div className="grid grid-cols-2 gap-12">
                        {forumInfo.attachmentDtos
                          .slice(1, 3)
                          .map((item, index) => (
                            <div 
                              key={index + 1}
                              className="w-full h-166 bg-cover bg-center bg-no-repeat rounded-8"
                              style={{
                                backgroundImage: `url(${getFullFilePath(item.path)})`
                              }}
                            />
                          ))}
                      </div>
                    )}

                    {/* 第三行：3张图片 */}
                    {forumInfo.attachmentDtos.length >= 4 && (
                      <div className="grid grid-cols-3 gap-12">
                        {forumInfo.attachmentDtos
                          .slice(3, 6)
                          .map((item, index) => (
                            <div
                              key={index + 3}
                              className="w-full h-150 bg-cover bg-center bg-no-repeat rounded-8"
                              style={{
                                backgroundImage: `url(${getFullFilePath(item.path)})`
                              }}
                            />
                          ))}
                      </div>
                    )}

                    {/* 第四行：3张图片 */}
                    {forumInfo.attachmentDtos.length >= 7 && (
                      <div className="grid grid-cols-3 gap-12">
                        {forumInfo.attachmentDtos
                          .slice(6, 9)
                          .map((item, index) => (
                            <div
                              key={index + 6}
                              className="w-full h-150 bg-cover bg-center bg-no-repeat rounded-8"
                              style={{
                                backgroundImage: `url(${getFullFilePath(item.path)})`
                              }}
                            />
                          ))}
                      </div>
                    )}
                  </section>
                )}
            </article>
          )}
        </div>
      </main>
      <Button
        className="fixed right-112 left-112 bottom-68 btn-12 bg-[#006BF7] h-48"
        type="primary"
        onClick={handleOpenInApp}
      >
        Open in App
      </Button>
      {/* 底部评论栏 */}
      <footer
        className="fixed bottom-0 left-0 w-full h-52 bg-[#F4F7FA] px-16 py-8 box-border flex items-center gap-16 border-t border-t-[1px] border-t-[#EAEEF4] border-t-solid"
        onClick={handleOpenInApp}
      >
        {/* 评论输入框 */}
        <Input
          placeholder="Say something..."
          className="bg-[#EAEEF4] h-36 rounded-12 border-none placeholder:text-14 placeholder:text-[#99A0AE] placeholder:font-normal"
          disabled={true}
        />
        {/* 点赞数 */}
        <div className="row-items-center gap-4">
          <Image width={24} height={24} src={Like} preview={false} />
          <span>{forumInfo?.accepted != null ? forumInfo.accepted : '-'}</span>
        </div>
        <div className="row-items-center gap-4">
          <Image width={24} height={24} src={Favourite} preview={false} />
          <span>
            {forumInfo?.favouriteCount != null ? forumInfo.favouriteCount : '-'}
          </span>
        </div>
        <div className="row-items-center gap-4">
          <Image width={24} height={24} src={Comment} preview={false} />
          <span>
            {forumInfo?.commentCount != null ? forumInfo.commentCount : '-'}
          </span>
        </div>
      </footer>
    </div>
  )
}

export default Forum
