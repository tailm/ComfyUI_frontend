import {
  createRouter,
  createWebHashHistory,
  createWebHistory
} from 'vue-router'

import { useUserStore } from '@/stores/userStore'
import LayoutDefault from '@/views/layouts/LayoutDefault.vue'

import { installPreservedQueryTracker } from '@/platform/navigation/preservedQueryTracker'
import { PRESERVED_QUERY_NAMESPACES } from '@/platform/navigation/preservedQueryNamespaces'

const isFileProtocol = window.location.protocol === 'file:'
const isDesktop = __DISTRIBUTION__ === 'desktop'

/**
 * Determine base path for the router.
 * - Electron: always root
 * - Standard web (including reverse proxy subpaths): use root path '/'
 */
function getBasePath(): string {
  if (isDesktop) return '/'
  return '/'
}

const basePath = getBasePath()

const router = createRouter({
  history: isFileProtocol
    ? createWebHashHistory()
    : createWebHistory(basePath),
  routes: [
    {
      path: '/',
      component: LayoutDefault,
      children: [
        {
          path: '',
          name: 'GraphView',
          component: () => import('@/views/GraphView.vue'),
          beforeEnter: async (_to, _from, next) => {
            const userStore = useUserStore()
            await userStore.initialize()
            if (userStore.needsLogin) {
              next({ name: 'LoginView' })
            } else {
              next()
            }
          }
        },
        {
          path: 'login',
          name: 'LoginView',
          component: () => import('@/views/LoginView.vue')
        }
      ]
    }
  ],

  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

installPreservedQueryTracker(router, [
  {
    namespace: PRESERVED_QUERY_NAMESPACES.TEMPLATE,
    keys: ['template', 'source', 'mode']
  },
  {
    namespace: PRESERVED_QUERY_NAMESPACES.SHARE,
    keys: ['share']
  }
])

export default router
