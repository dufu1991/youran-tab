<script>
  // 设置面板里的开关：整行可点，切换时把新值交给 onchange
  let { label = '', checked = false, disabled = false, descriptionId, class: className = '', onchange } = $props()
</script>

<button
  type="button"
  class="flex w-full min-h-6 items-center justify-between gap-2 cursor-pointer text-left disabled:cursor-not-allowed disabled:opacity-50 {className}"
  {disabled}
  onclick={() => onchange?.(!checked)}
  role="switch"
  aria-checked={checked}
  aria-describedby={descriptionId}
>
  <span>{label}</span>
  <span
    class="relative w-7 h-4 shrink-0 rounded-full transition-colors {checked ? 'bg-neutral-800 dark:bg-neutral-300' : 'bg-neutral-300 dark:bg-neutral-600'}"
    aria-hidden="true"
  >
    <span class="absolute top-0.5 left-0.5 size-3 rounded-full transition-transform {checked ? 'translate-x-3 bg-white dark:bg-neutral-900' : 'bg-white'}"></span>
  </span>
</button>
