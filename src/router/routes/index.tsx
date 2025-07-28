import { lazy, Suspense } from 'react'

// 论坛详情页面
const Forum = lazy(() => import('@/pages/forum'))

const routes = [
  {
    path: '/forum/:id',
    element: (
      <Suspense>
        <Forum />
      </Suspense>
    ),
  },
]

export default routes
