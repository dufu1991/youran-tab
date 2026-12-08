import { flushSync, mount, unmount } from 'svelte'
import { get } from 'svelte/store'
import OnboardingTour from './OnboardingTour.svelte'
import { t } from './i18n.js'
import { setItemIfAbsent } from './storage.js'
import { editMode } from './stores.js'
import './onboarding.css'

const ONBOARDING_SEEN_KEY = 'youran_onboarding_seen'
const SEARCH_SELECTOR = '[data-onboarding="search"]'
const SITE_TILE_SELECTOR = '[data-onboarding="sites"] a[data-context-item="site"]'
const SETTINGS_SELECTOR = '[data-onboarding="settings"]'
const ADD_SITE_SELECTOR = '[data-onboarding="add-site"]'

export const startOnboarding = async () => {
  const translate = get(t)
  const siteTile = document.querySelector(SITE_TILE_SELECTOR)

  const baseSteps = [
    {
      id: 'search',
      selector: SEARCH_SELECTOR,
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'sites',
      selector: SITE_TILE_SELECTOR,
      side: 'right',
      align: 'start',
    },
    {
      id: 'settings',
      selector: SETTINGS_SELECTOR,
      side: 'top',
      align: 'end',
    },
  ]
    .filter(({ selector }) => document.querySelector(selector))
    .map(({ id, selector, side, align }) => ({
      id,
      title: translate(`onboarding.${id}Title`),
      description: translate(`onboarding.${id}Description`),
      getElement: () => document.querySelector(selector),
      side,
      align,
      requiresEditMode: false,
    }))

  if (!baseSteps.length || !(await setItemIfAbsent(ONBOARDING_SEEN_KEY, true))) return

  const steps = [...baseSteps]
  if (siteTile?.isConnected) {
    steps.push({
      id: 'organize',
      title: translate('onboarding.organizeTitle'),
      description: translate('onboarding.organizeDescription'),
      getElement: () => document.querySelector(SITE_TILE_SELECTOR),
      side: 'right',
      align: 'start',
      requiresEditMode: true,
      showEditActions: true,
    })
  }
  steps.push({
    id: 'add',
    title: translate('onboarding.addTitle'),
    description: translate('onboarding.addDescription'),
    getElement: () => document.querySelector(ADD_SITE_SELECTOR),
    side: 'top',
    align: 'center',
    requiresEditMode: true,
    allowTargetClick: true,
    doneLabel: translate('site.add'),
    onDone: (button) => button?.click(),
  })

  const wasEditing = get(editMode)
  let tourInstance = null

  const closeTour = () => {
    editMode.set(wasEditing)
    if (!tourInstance) return
    const instance = tourInstance
    tourInstance = null
    unmount(instance)
  }

  tourInstance = mount(OnboardingTour, {
    target: document.body,
    props: {
      steps,
      labels: {
        skip: translate('onboarding.skip'),
        previous: translate('onboarding.previous'),
        next: translate('onboarding.next'),
        done: translate('onboarding.done'),
      },
      onstepchange: ({ from, to }) => {
        const enteringEdit = !steps[from]?.requiresEditMode && steps[to]?.requiresEditMode
        const leavingEdit = steps[from]?.requiresEditMode && !steps[to]?.requiresEditMode
        if (enteringEdit) {
          flushSync(() => editMode.set(true))
          if (!document.querySelector(ADD_SITE_SELECTOR)) return false
        } else if (leavingEdit) {
          flushSync(() => editMode.set(wasEditing))
        }
        return true
      },
      onclose: closeTour,
    },
  })
}
