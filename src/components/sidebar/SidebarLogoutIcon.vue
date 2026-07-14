<template>
  <SidebarIcon
    icon="pi pi-sign-out"
    :tooltip="tooltip"
    :label="$t('sideToolbar.logout')"
    @click="logout"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useUserStore } from '@/stores/userStore'

import SidebarIcon from './SidebarIcon.vue'

const { t } = useI18n()
const userStore = useUserStore()

const tooltip = computed(() => {
  const username = userStore.currentUser?.username || localStorage['Comfy.userName'] || 'User'
  return `${t('sideToolbar.logout')} (${username})`
})

const logout = async () => {
  await userStore.logout()
  // Redirect to login page using absolute path
  window.location.href = window.location.origin + '/login'
}
</script>
