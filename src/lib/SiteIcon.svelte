<script>
  import { isDark } from './stores.js'
  import { resolveSiteIcon, handleIconError, handleIconLoad } from './favicon.js'
  import { onlineIconConsent } from './onlineIconConsent.js'

  // 站点图标：按明暗选择自定义图标，加载成功后在后台缓存或探测更清晰的图标，加载失败时退回备用来源
  let { site, class: className = '', style = '' } = $props()
</script>

<img
  src={resolveSiteIcon(site, $isDark, $onlineIconConsent)}
  alt=""
  class={className}
  {style}
  onload={(event) => handleIconLoad(event, site)}
  onerror={(event) => handleIconError(event, site)}
/>
