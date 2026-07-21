<!-- A popover that shows current user information and actions -->
<template>
  <div
    class="current-user-popover -m-3 w-fit max-w-96 min-w-80 rounded-lg border border-border-default bg-base-background p-2 shadow-[1px_1px_8px_0_rgba(0,0,0,0.4)]"
  >
    <!-- User Info Section -->
    <div class="mb-4 flex flex-col items-center px-0 py-3">
      <UserAvatar
        class="mb-1"
        :photo-url="userPhotoUrl"
        :pt:icon:class="{
          'text-2xl!': !userPhotoUrl
        }"
        size="large"
      />

      <!-- User Details -->
      <h3 class="my-0 mb-1 truncate text-base font-bold text-base-foreground">
        {{ userDisplayName || $t('g.user') }}
      </h3>
      <p v-if="userEmail" class="my-0 truncate text-sm text-muted">
        {{ userEmail }}
      </p>
    </div>

    <!-- Workspace Selector -->
    <div class="relative">
      <div
        ref="workspaceSwitcherTrigger"
        class="flex cursor-pointer items-center justify-between rounded-lg px-4 py-2 hover:bg-secondary-background-hover"
        data-testid="workspace-switcher-trigger"
        @click="toggleWorkspaceSwitcher"
      >
        <div class="flex min-w-0 flex-1 items-center gap-2">
          <WorkspaceProfilePic
            class="size-6 shrink-0 text-xs"
            :workspace-name="workspaceName"
          />
          <span class="truncate text-sm text-base-foreground">{{
            workspaceName
          }}</span>
        </div>
        <i class="pi pi-chevron-down shrink-0 text-sm text-muted-foreground" />
      </div>

      <div
        v-if="isWorkspaceSwitcherOpen"
        ref="workspaceSwitcherPanel"
        class="absolute top-0 right-full z-10 mr-4 rounded-lg border border-border-default bg-base-background shadow-[1px_1px_8px_0_rgba(0,0,0,0.4)]"
        data-testid="workspace-switcher-panel"
      >
        <WorkspaceSwitcherPopover
          @select="isWorkspaceSwitcherOpen = false"
          @create="handleCreateWorkspace"
        />
      </div>
    </div>

    <!-- Credits Section -->
    <div class="flex items-center gap-2 px-4 py-2">
      <i class="icon-[lucide--component] text-sm text-amber-400" />
      <Skeleton
        v-if="isLoadingBalance"
        width="4rem"
        height="1.25rem"
        class="w-full"
      />
      <span v-else class="text-base font-semibold text-base-foreground">{{
        displayedCredits
      }}</span>
      <Button
        v-tooltip="{ value: $t('credits.unified.tooltip'), showDelay: 300 }"
        variant="muted-textonly"
        size="icon-sm"
        class="mr-auto"
        :aria-label="$t('credits.unified.tooltip')"
        data-testid="credits-info-button"
      >
        <i class="icon-[lucide--circle-help]" />
      </Button>
      <!-- Upgrade to add credits (free tier) -->
      <Button
        v-if="isActiveSubscription && permissions.canTopUp && isFreeTier"
        variant="gradient"
        size="sm"
        data-testid="upgrade-to-add-credits-button"
        @click="handleUpgradeToAddCredits"
      >
        {{ $t('subscription.upgradeToAddCredits') }}
      </Button>
      <!-- Claim Points (subscribed + personal or workspace owner only, paid tier) -->
      <Button
        v-else-if="isActiveSubscription && permissions.canTopUp"
        variant="secondary"
        size="sm"
        class="text-base-foreground"
        data-testid="add-credits-button"
        @click="handleClaimPoints"
      >
        {{ $t('points.claimPoints') }}
      </Button>
      <!-- Subscribe/Resubscribe (only when not subscribed or cancelled) -->
      <SubscribeButton
        v-if="showSubscribeAction && isPersonalWorkspace"
        :fluid="false"
        :label="
          isCancelled
            ? $t('subscription.resubscribe')
            : $t('workspaceSwitcher.subscribe')
        "
        size="sm"
        button-variant="gradient"
      />
      <Button
        v-if="
          showSubscribeAction &&
          !isPersonalWorkspace &&
          (!isCancelled || permissions.canManageSubscriptionLifecycle)
        "
        variant="primary"
        size="sm"
        @click="handleOpenPlansAndPricing"
      >
        {{
          isCancelled
            ? $t('subscription.resubscribe')
            : $t('workspaceSwitcher.subscribe')
        }}
      </Button>
    </div>

    <Divider class="mx-0 my-2" />

    <!-- Plans & Pricing (PERSONAL and OWNER only) -->
    <div
      v-if="showPlansAndPricing"
      class="flex cursor-pointer items-center gap-2 px-4 py-2 hover:bg-secondary-background-hover"
      data-testid="plans-pricing-menu-item"
      @click="handleOpenPlansAndPricing"
    >
      <i class="icon-[lucide--receipt-text] text-sm text-muted-foreground" />
      <span class="flex-1 text-sm text-base-foreground">{{
        $t('subscription.plansAndPricing')
      }}</span>
    </div>

    <!-- Manage Plan (PERSONAL and OWNER, only if subscribed) -->
    <div
      v-if="showManagePlan"
      class="flex cursor-pointer items-center gap-2 px-4 py-2 hover:bg-secondary-background-hover"
      data-testid="manage-plan-menu-item"
      @click="handleOpenPlanAndCreditsSettings"
    >
      <i class="icon-[lucide--file-text] text-sm text-muted-foreground" />
      <span class="flex-1 text-sm text-base-foreground">{{
        $t('subscription.managePlan')
      }}</span>
    </div>

    <!-- Points (always shown) -->
    <div
      class="flex cursor-pointer items-center gap-2 px-4 py-2 hover:bg-secondary-background-hover"
      data-testid="partner-nodes-menu-item"
      @click="handleOpenPointsSettings"
    >
      <i class="icon-[lucide--tag] text-sm text-muted-foreground" />
      <span class="flex-1 text-sm text-base-foreground">{{
        $t('points.title')
      }}</span>
    </div>

    <Divider class="mx-0 my-2" />

    <!-- Workspace Settings (always shown) -->
    <div
      class="flex cursor-pointer items-center gap-2 px-4 py-2 hover:bg-secondary-background-hover"
      data-testid="workspace-settings-menu-item"
      @click="handleOpenWorkspaceSettings"
    >
      <i class="icon-[lucide--users] text-sm text-muted-foreground" />
      <span class="flex-1 text-sm text-base-foreground">{{
        $t('userSettings.workspaceSettings')
      }}</span>
    </div>

    <!-- Account Settings (always shown) -->
    <div
      class="flex cursor-pointer items-center gap-2 px-4 py-2 hover:bg-secondary-background-hover"
      data-testid="user-settings-menu-item"
      @click="handleOpenUserSettings"
    >
      <i class="icon-[lucide--settings-2] text-sm text-muted-foreground" />
      <span class="flex-1 text-sm text-base-foreground">{{
        $t('userSettings.accountSettings')
      }}</span>
    </div>

    <Divider class="mx-0 my-2" />

    <!-- Logout (always shown) -->
    <div
      class="flex cursor-pointer items-center gap-2 px-4 py-2 hover:bg-secondary-background-hover"
      data-testid="logout-menu-item"
      @click="handleLogout"
    >
      <i class="icon-[lucide--log-out] text-sm text-muted-foreground" />
      <span class="flex-1 text-sm text-base-foreground">{{
        $t('auth.signOut.signOut')
      }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onClickOutside } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import Divider from 'primevue/divider'
import Skeleton from 'primevue/skeleton'
import { computed, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'primevue/usetoast'

import { formatCreditsFromCents } from '@/base/credits/comfyCredits'
import UserAvatar from '@/components/common/UserAvatar.vue'
import WorkspaceProfilePic from '@/platform/workspace/components/WorkspaceProfilePic.vue'
import WorkspaceSwitcherPopover from '@/platform/workspace/components/WorkspaceSwitcherPopover.vue'
import Button from '@/components/ui/button/Button.vue'
import { useCurrentUser } from '@/composables/auth/useCurrentUser'

import { useExternalLink } from '@/composables/useExternalLink'
import { useBillingContext } from '@/composables/billing/useBillingContext'
import { usePoints } from '@/composables/points/usePoints'
import SubscribeButton from '@/platform/cloud/subscription/components/SubscribeButton.vue'
import { useSubscriptionDialog } from '@/platform/cloud/subscription/composables/useSubscriptionDialog'
import { isCloud } from '@/platform/distribution/types'
import { useTelemetry } from '@/platform/telemetry'
import { useWorkspaceUI } from '@/platform/workspace/composables/useWorkspaceUI'
import { useTeamWorkspaceStore } from '@/platform/workspace/stores/teamWorkspaceStore'
import { useSettingsDialog } from '@/platform/settings/composables/useSettingsDialog'
import { useDialogService } from '@/services/dialogService'

const workspaceStore = useTeamWorkspaceStore()
const {
  initState,
  workspaceName,
  isInPersonalWorkspace: isPersonalWorkspace
} = storeToRefs(workspaceStore)
const { permissions } = useWorkspaceUI()
const isWorkspaceSwitcherOpen = ref(false)
const workspaceSwitcherTrigger = useTemplateRef('workspaceSwitcherTrigger')
const workspaceSwitcherPanel = useTemplateRef('workspaceSwitcherPanel')

onClickOutside(
  workspaceSwitcherPanel,
  () => {
    isWorkspaceSwitcherOpen.value = false
  },
  { ignore: [workspaceSwitcherTrigger] }
)

const emit = defineEmits<{
  close: []
}>()

const { buildDocsUrl, docsPaths } = useExternalLink()

const { userDisplayName, userEmail, userPhotoUrl, handleSignOut } =
  useCurrentUser()
const settingsDialog = useSettingsDialog()
const dialogService = useDialogService()
const toast = useToast()
const {
  isActiveSubscription,
  isFreeTier,
  subscription,
  balance,
  isLoading,
  fetchBalance
} = useBillingContext()
const {
  balance: pointsBalance,
  formattedBalance: pointsFormattedBalance,
  isInsufficient: pointsIsInsufficient,
  fetchBalance: fetchPointsBalance,
  setBalance: setPointsBalance
} = usePoints()

const isCancelled = computed(() => subscription.value?.isCancelled ?? false)
const subscriptionDialog = useSubscriptionDialog()

const { t, locale } = useI18n()
const isLoadingBalance = isLoading

// 使用本地积分余额
const displayedCredits = pointsFormattedBalance

const showPlansAndPricing = computed(
  () => permissions.value.canManageSubscription
)
const showManagePlan = computed(
  () => permissions.value.canManageSubscription && isActiveSubscription.value
)
const showSubscribeAction = computed(
  () =>
    permissions.value.canManageSubscription &&
    (!isActiveSubscription.value || isCancelled.value)
)

const handleOpenUserSettings = () => {
  settingsDialog.show('user')
  emit('close')
}

const handleOpenWorkspaceSettings = () => {
  settingsDialog.show('workspace')
  emit('close')
}

const handleOpenPlansAndPricing = () => {
  subscriptionDialog.showPricingTable({ reason: 'avatar_menu_plans' })
  emit('close')
}

const handleOpenPlanAndCreditsSettings = () => {
  if (isCloud) {
    settingsDialog.show('workspace')
  } else {
    settingsDialog.show('credits')
  }

  emit('close')
}

const handleUpgradeToAddCredits = () => {
  subscriptionDialog.showPricingTable({ reason: 'upgrade_to_add_credits' })
  emit('close')
}

const handleTopUp = () => {
  useTelemetry()?.trackAddApiCreditButtonClicked({ source: 'avatar_menu' })
  dialogService.showTopUpCreditsDialog()
  emit('close')
}

const handleOpenPointsSettings = () => {
  settingsDialog.show('credits')
  emit('close')
}

const handleClaimPoints = async () => {
  try {
    const { pointsApi } = await import('@/scripts/pointsApi')
    const result = await pointsApi.claimDailyPoints()
    toast.add({
      severity: 'success',
      summary: t('points.claimSuccess'),
      detail: t('points.claimSuccessMessage', { amount: result.amount }),
      life: 5000
    })
    await fetchPointsBalance()
  } catch (e: any) {
    toast.add({
      severity: 'error',
      summary: t('points.claimFailed'),
      detail: e.message || t('points.claimFailedMessage'),
      life: 5000
    })
  }
}

const handleLogout = async () => {
  await handleSignOut()
  emit('close')
}

const handleCreateWorkspace = () => {
  isWorkspaceSwitcherOpen.value = false
  dialogService.showCreateWorkspaceDialog()
  emit('close')
}

const toggleWorkspaceSwitcher = () => {
  isWorkspaceSwitcherOpen.value = !isWorkspaceSwitcherOpen.value
}

const refreshBalance = () => {
  void fetchBalance()
  void fetchPointsBalance()
}

defineExpose({ refreshBalance })
</script>
