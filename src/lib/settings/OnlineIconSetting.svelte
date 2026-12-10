<script>
  import { t } from '../i18n.js'
  import { onlineIconConsent } from '../onlineIconConsent.js'
  import SettingSwitch from './SettingSwitch.svelte'

  const descriptionId = $props.id()
  let pending = $state(false)
  let failed = $state(false)

  const change = async (enabled) => {
    pending = true
    failed = false
    await onlineIconConsent.setEnabled(enabled).catch(() => { failed = true })
    pending = false
  }
</script>

<div class="space-y-1">
  <SettingSwitch
    label={$t('onlineIcons.label')}
    checked={$onlineIconConsent}
    disabled={pending}
    {descriptionId}
    onchange={change}
  />
  <p id={descriptionId} class="text-xs leading-4 not-dark:text-neutral-500 dark:text-neutral-400">
    {$t('onlineIcons.description')}
  </p>
  {#if failed}
    <p class="text-xs text-red-600 dark:text-red-400" role="status">{$t('onlineIcons.error')}</p>
  {/if}
</div>
