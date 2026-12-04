import './index.css'

import { createApp, h, ref } from 'vue'

import router from './router'

import App from './App.vue'
import GlobalNavbar from './components/GlobalNavbar.vue'
import DemoEnvironmentBanner from './components/DemoEnvironmentBanner.vue'

import {
  Button,
  setConfig,
  frappeRequest,
  resourcesPlugin,
} from 'frappe-ui'

import VueApexCharts from 'vue3-apexcharts'


let vueApp = null
let mountedMainSection = null
let previousMainSectionPadding = ''
let pageHeadObserver = null
let hiddenPageHeads = []
let mountRetryTimer = null
let mountAttempts = 0
let themeObserver = null
let globalNavbarApp = null
let globalNavbarRetryTimer = null
let globalNavbarAttempts = 0
let globalNavbarThemeObserver = null
let deskBannerApp = null
let deskBannerRetryTimer = null
let deskBannerAttempts = 0
let deskBannerThemeObserver = null


function unmountGlobalNavbar() {
  if (globalNavbarRetryTimer) {
    clearTimeout(globalNavbarRetryTimer)
    globalNavbarRetryTimer = null
  }

  globalNavbarAttempts = 0
  if (globalNavbarThemeObserver) {
    globalNavbarThemeObserver.disconnect()
    globalNavbarThemeObserver = null
  }

  if (globalNavbarApp) {
    globalNavbarApp.unmount()
    globalNavbarApp = null
  }

  document.getElementById('hrms-dashboard-global-navbar-host')?.remove()
}

function unmountDeskDemoBanner() {
  if (deskBannerRetryTimer) {
    clearTimeout(deskBannerRetryTimer)
    deskBannerRetryTimer = null
  }

  deskBannerAttempts = 0
  if (deskBannerThemeObserver) {
    deskBannerThemeObserver.disconnect()
    deskBannerThemeObserver = null
  }

  if (deskBannerApp) {
    deskBannerApp.unmount()
    deskBannerApp = null
  }

  document.getElementById('hrms-dashboard-desk-demo-banner-host')?.remove()
}

function mountDeskDemoBanner() {
  const navbar = document.querySelector('.desktop-wrapper > .desktop-navbar')
  if (!navbar) {
    return false
  }

  const parent = navbar.parentElement
  const existingHost = document.getElementById('hrms-dashboard-desk-demo-banner-host')
  if (existingHost?.parentElement === parent && deskBannerApp) {
    return true
  }

  unmountDeskDemoBanner()

  const host = document.createElement('div')
  host.id = 'hrms-dashboard-desk-demo-banner-host'
  host.style.width = '100%'
  host.style.boxSizing = 'border-box'
  parent.insertBefore(host, navbar)

  const themeIsDark = ref(false)
  const syncTheme = () => {
    const root = document.documentElement
    const themeMode = root.getAttribute('data-theme-mode')
    themeIsDark.value =
      themeMode === 'light' || themeMode === 'dark'
        ? themeMode === 'dark'
        : root.getAttribute('data-theme') === 'dark'
  }
  syncTheme()
  deskBannerThemeObserver = new MutationObserver(syncTheme)
  deskBannerThemeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-theme-mode']
  })

  const shadow = host.attachShadow({ mode: 'open' })
  const css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = '/assets/hrms_dashboard/frontend/index.css'
  shadow.appendChild(css)

  const container = document.createElement('div')
  container.style.width = '100%'
  container.style.boxSizing = 'border-box'
  shadow.appendChild(container)

  deskBannerApp = createApp({
    setup() {
      return () => h(DemoEnvironmentBanner, { isDarkTheme: themeIsDark.value })
    }
  })
  deskBannerApp.mount(container)

  return true
}

function mountDeskDemoBannerWhenReady() {
  if (!window.frappe || !isDeskHomeRoute()) {
    unmountDeskDemoBanner()
    return
  }

  if (mountDeskDemoBanner()) {
    deskBannerAttempts = 0
    return
  }

  deskBannerAttempts += 1
  if (deskBannerAttempts >= 30) {
    console.error('HRMS demo banner could not mount because the Desk navbar was not available')
    deskBannerAttempts = 0
    return
  }

  deskBannerRetryTimer = setTimeout(() => {
    deskBannerRetryTimer = null
    mountDeskDemoBannerWhenReady()
  }, 100)
}

function isDeskHomeRoute(route) {
  if (window.frappe?.container?.page?.id === 'page-desktop') {
    return true
  }

  const activeRoute = route || window.frappe?.get_route?.()
  return !activeRoute?.some(Boolean)
}

function addHRMSDashboardMenuItem() {
  const menuItems = window.frappe?.app?.sidebar?.sidebar_header?.dropdown_items
  if (!Array.isArray(menuItems)) {
    return
  }

  if (!menuItems.some(item => item.name === 'hrms-dashboard')) {
    const desktopIndex = menuItems.findIndex(item => item.name === 'desktop')
    menuItems.splice(desktopIndex + 1, 0, {
      name: 'hrms-dashboard',
      label: window.frappe._ ? window.frappe._('HRMS Dashboard') : 'HRMS Dashboard',
      icon: 'layout-dashboard',
      onClick: () => window.frappe.set_route('hrms_dashboard')
    })
  }

  if (!menuItems.some(item => item.name === 'clear-hrms-demo-data')) {
    const dashboardIndex = menuItems.findIndex(item => item.name === 'hrms-dashboard')
    menuItems.splice(dashboardIndex + 1, 0, {
      name: 'clear-hrms-demo-data',
      label: window.frappe._ ? window.frappe._('Clear demo data') : 'Clear demo data',
      icon: 'trash',
      onClick: () => {
        const translate = window.frappe._ || (message => message)
        window.frappe.confirm(
          translate(
            'This will delete all HR and Payroll records, including employees and payroll data. Frappe keeps deleted documents in its recovery list. ERPNext records and system settings will be kept. Submitted or linked records stop the operation without clearing data. Continue?'
          ),
          () => {
            window.frappe.call({
              method: 'hrms_dashboard.api.clear_hrms_demo_data',
              freeze: true,
              freeze_message: translate('Clearing HRMS records...'),
              callback: response => {
                if (response.message) {
                  window.frappe.show_alert({
                    message: response.message,
                    indicator: 'green'
                  })
                }
              }
            })
          }
        )
      }
    })
  }
}

function mountGlobalNavbar() {
  if (
    !window.frappe ||
    frappe.get_route()?.[0] === 'hrms_dashboard' ||
    isDeskHomeRoute()
  ) {
    return false
  }

  const currentPage = frappe.container?.page
  const pageContainer =
    currentPage?.closest?.('.page-container') ||
    (currentPage?.classList?.contains('page-container') ? currentPage : null) ||
    [...document.querySelectorAll('.page-container')].find(
      page => page.getClientRects().length > 0
    )

  if (!pageContainer) {
    return false
  }

  const existingHost = document.getElementById('hrms-dashboard-global-navbar-host')
  if (existingHost?.parentElement === pageContainer && globalNavbarApp) {
    return true
  }

  unmountGlobalNavbar()

  const host = document.createElement('div')
  host.id = 'hrms-dashboard-global-navbar-host'
  const syncGlobalNavbarTheme = () => {
    host.setAttribute(
      'data-theme',
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'dark'
        : 'light'
    )
  }
  syncGlobalNavbarTheme()
  globalNavbarThemeObserver = new MutationObserver(syncGlobalNavbarTheme)
  globalNavbarThemeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  })

  const pageHead = [...pageContainer.children].find(
    child => child.classList.contains('page-head')
  )

  if (pageHead) {
    pageContainer.insertBefore(host, pageHead)
  } else {
    pageContainer.prepend(host)
  }

  const shadow = host.attachShadow({ mode: 'open' })
  const css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = '/assets/hrms_dashboard/frontend/index.css'
  shadow.appendChild(css)

  const container = document.createElement('div')
  container.id = 'hrms-dashboard-global-navbar'
  container.style.width = '100%'
  container.style.boxSizing = 'border-box'
  shadow.appendChild(container)

  globalNavbarApp = createApp(GlobalNavbar)
  globalNavbarApp.mount(container)

  return true
}


function mountGlobalNavbarWhenReady() {
  if (
    !window.frappe ||
    frappe.get_route()?.[0] === 'hrms_dashboard' ||
    isDeskHomeRoute()
  ) {
    unmountGlobalNavbar()
    return
  }

  if (mountGlobalNavbar()) {
    globalNavbarAttempts = 0
    return
  }

  globalNavbarAttempts += 1
  if (globalNavbarAttempts >= 30) {
    console.error(
      'HRMS navbar could not mount because the Frappe page container was not available'
    )
    globalNavbarAttempts = 0
    return
  }

  globalNavbarRetryTimer = setTimeout(() => {
    globalNavbarRetryTimer = null
    mountGlobalNavbarWhenReady()
  }, 100)
}


function hideFrappePageHead() {

  document.querySelectorAll('.page-head').forEach((pageHead) => {

    if (
      pageHead.style.display === 'none' &&
      hiddenPageHeads.some(
        item => item.element === pageHead
      )
    ) {
      return
    }

    hiddenPageHeads.push({
      element: pageHead,
      display: pageHead.style.display
    })

    pageHead.style.display = 'none'

  })

}


function restoreFrappePageHeads() {

  hiddenPageHeads.forEach(({ element, display }) => {
    element.style.display = display
  })

  hiddenPageHeads = []

  if (pageHeadObserver) {
    pageHeadObserver.disconnect()
    pageHeadObserver = null
  }

}


function mountHRMSDashboard() {

  if (!window.frappe) {
    return false
  }


  const route = frappe.get_route()


  if (
    !route ||
    route[0] !== 'hrms_dashboard'
  ) {
    return false
  }


  /*
   * Prevent duplicate mounting
   */
  if (
    document.getElementById(
      'hrms-dashboard-vue-host'
    )
  ) {
    return true
  }


  /*
   * Frappe main content
   */
  const currentPage =
    frappe.container?.page

  const mainSection =
    currentPage?.querySelector(
      '.layout-main-section'
    ) ||
    [...document.querySelectorAll(
      '.layout-main-section'
    )].find(
      section => section.getClientRects().length > 0
    )


  if (!mainSection) {
    return false
  }

  document.body.classList.add('hrms-dashboard-topbar')
  hideFrappePageHead()
  pageHeadObserver = new MutationObserver(hideFrappePageHead)
  pageHeadObserver.observe(document.body, {
    childList: true,
    subtree: true
  })
  mountedMainSection = mainSection
  previousMainSectionPadding = mainSection.style.padding


  /*
   * Remove padding only from
   * HRMS Dashboard content.
   */
  mainSection.style.padding = '0'


  /*
   * Create host
   */
  const host =
    document.createElement('div')

  host.id =
    'hrms-dashboard-vue-host'

  host.style.width =
    '100%'

  host.style.minHeight =
    'calc(100vh - 100px)'

  host.style.boxSizing =
    'border-box'

  const syncDashboardTheme = () => {
    host.setAttribute(
      'data-theme',
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'dark'
        : 'light'
    )
  }

  syncDashboardTheme()
  themeObserver = new MutationObserver(syncDashboardTheme)
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  })


  mainSection.replaceChildren(host)


  /*
   * Create Shadow DOM
   *
   * HRMS CSS will stay inside this
   * Shadow DOM.
   */
  const shadow =
    host.attachShadow({
      mode: 'open'
    })


  /*
   * Load HRMS CSS ONLY inside
   * Shadow DOM.
   */
  const css =
    document.createElement('link')

  css.rel =
    'stylesheet'

  css.href =
    '/assets/hrms_dashboard/frontend/index.css'

  shadow.appendChild(css)


  /*
   * Vue container
   */
  const container =
    document.createElement('div')

  container.id =
    'hrms-dashboard-vue'

  container.style.width =
    '100%'

  container.style.minHeight =
    '100%'

  container.style.boxSizing =
    'border-box'


  shadow.appendChild(container)


  /*
   * Create Vue app
   */
  vueApp =
    createApp(App)


  /*
   * Frappe UI
   */
  setConfig(
    'resourceFetcher',
    frappeRequest
  )


  vueApp.use(router)

  vueApp.use(
    resourcesPlugin
  )

  vueApp.use(
    VueApexCharts
  )


  /*
   * Components
   */
  vueApp.component(
    'Button',
    Button
  )

  vueApp.component(
    'apexchart',
    VueApexCharts
  )


  /*
   * Mount Vue
   */
  vueApp.mount(
    container
  )


  console.log(
    'HRMS Dashboard mounted successfully'
  )

  return true
}


/*
 * Remove dashboard
 */
function unmountHRMSDashboard() {

  restoreFrappePageHeads()

  if (themeObserver) {
    themeObserver.disconnect()
    themeObserver = null
  }

  if (mountRetryTimer) {
    clearTimeout(mountRetryTimer)
    mountRetryTimer = null
  }

  mountAttempts = 0

  if (vueApp) {

    try {
      vueApp.unmount()
    } catch (error) {
      console.error(
        'HRMS Vue unmount error:',
        error
      )
    }

    vueApp = null
  }


  const host =
    document.getElementById(
      'hrms-dashboard-vue-host'
    )


  if (host) {
    host.remove()
  }

  if (mountedMainSection) {
    mountedMainSection.style.padding = previousMainSectionPadding
    mountedMainSection = null
    previousMainSectionPadding = ''
  }

  document.body.classList.remove('hrms-dashboard-topbar')
}


function mountDashboardWhenReady() {

  const route =
    window.frappe?.get_route?.()


  if (!route || route[0] !== 'hrms_dashboard') {
    unmountHRMSDashboard()
    return
  }


  if (mountHRMSDashboard()) {
    mountAttempts = 0
    return
  }


  mountAttempts += 1

  if (mountAttempts >= 30) {
    console.error(
      'HRMS Dashboard could not mount because the Frappe main section was not available'
    )
    mountAttempts = 0
    return
  }


  mountRetryTimer = setTimeout(() => {
    mountRetryTimer = null
    mountDashboardWhenReady()
  }, 100)
}


function checkRouteAfterRender() {
  setTimeout(checkRoute, 300)

  if (typeof frappe.after_ajax === 'function') {
    frappe.after_ajax(() => {
      setTimeout(checkRoute, 0)
    })
  }
}


/*
 * Check current route
 */
function checkRoute() {

  if (
    !window.frappe ||
    typeof frappe.get_route !== 'function'
  ) {
    return
  }


  const route =
    frappe.get_route()

  addHRMSDashboardMenuItem()

  if (
    route &&
    route[0] === 'hrms_dashboard'
  ) {
    unmountDeskDemoBanner()
    unmountGlobalNavbar()

    if (mountRetryTimer) {
      clearTimeout(mountRetryTimer)
    }

    mountAttempts = 0
    mountRetryTimer = setTimeout(() => {
      mountRetryTimer = null
      mountDashboardWhenReady()
    }, 300)

  } else if (isDeskHomeRoute(route)) {
    unmountGlobalNavbar()
    unmountHRMSDashboard()
    mountDeskDemoBannerWhenReady()

  } else {
    unmountDeskDemoBanner()

    unmountHRMSDashboard()

    if (globalNavbarRetryTimer) {
      clearTimeout(globalNavbarRetryTimer)
    }

    globalNavbarRetryTimer = setTimeout(() => {
      globalNavbarRetryTimer = null
      mountGlobalNavbarWhenReady()
    }, 300)

  }
}


/*
 * Initialize
 */
function initialize() {

  if (
    !window.frappe ||
    !frappe.router ||
    typeof frappe.router.on !== 'function' ||
    typeof frappe.get_route !== 'function'
  ) {

    setTimeout(
      initialize,
      200
    )

    return
  }

  /*
   * Initial load
   */
  setTimeout(() => {
    checkRouteAfterRender()
  }, 500)


  /*
   * Frappe navigation
   */
  frappe.router.on(
    'change',
    () => {
      checkRouteAfterRender()
    }
  )

  if (window.jQuery) {
    window.jQuery(document).on('sidebar_setup.hrmsDashboardMenu', () => {
      setTimeout(addHRMSDashboardMenuItem, 0)
    })
  }
}


initialize()