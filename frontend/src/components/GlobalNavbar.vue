<template>
  <DemoEnvironmentBanner :is-dark-theme="isDarkTheme" />
  <header ref="navbarHeader"
    class="sticky top-0 z-30 mb-2 border-b border-[#e9e5f1] bg-white/95 px-3 py-2 shadow-sm sm:px-5 sm:backdrop-blur lg:px-8">
    <div class="flex min-h-10 flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
      <button type="button"
        class="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-[#e9e5f1] text-[#625c70] hover:bg-purple-50 hover:text-[#453D89] sm:hidden"
        :aria-label="t('Open navigation menu')" @click="toggleMobileSidebar">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <div ref="workspaceMenu" class="relative shrink-0">
        <button type="button"
          class="flex min-h-10 items-center gap-2 rounded-lg border border-[#e9e5f1] bg-white px-2.5 text-left hover:border-[#c9bddf] sm:px-3"
          aria-haspopup="menu" :aria-expanded="workspaceMenuOpen" @click="workspaceMenuOpen = !workspaceMenuOpen">
          <span class="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#453D89] to-[#C8499A] text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </span>
          <span class="hidden min-w-0 sm:block">
            <span class="block truncate text-xs font-bold text-[#25213a]">HR Setup</span>
            <span class="block truncate text-[10px] text-gray-500">Frappe HR</span>
          </span>
          <svg class="hidden text-gray-500 sm:block" xmlns="http://www.w3.org/2000/svg" width="14" height="14"
            viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
            stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div v-if="workspaceMenuOpen"
          class="absolute left-0 top-full z-50 mt-2 w-[min(15rem,calc(100vw-1.5rem))] rounded-xl border border-[#e9e5f1] bg-white p-2 shadow-xl"
          role="menu" :aria-label="t('HRMS workspace')">
          <div class="flex items-center justify-between px-3 py-1">
            <p class="text-[10px] font-bold uppercase tracking-wider text-gray-500">{{ t("HRMS workspace") }}</p>
            <button type="button" class="grid h-8 w-8 place-items-center rounded-md text-gray-500 hover:bg-purple-50"
              :aria-label="t('Close HRMS workspace menu')" @click="workspaceMenuOpen = false">×</button>
          </div>
          <button v-for="item in workspaceMenuItems" :key="item.href" type="button"
            class="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold hover:bg-purple-50" role="menuitem"
            @click="openWorkspaceRoute(item.href)">{{ t(item.label) }}</button>
          <p v-if="!workspaceMenuItems.length" class="px-3 py-2 text-xs text-gray-500">
            {{ t("No HRMS navigation links are available.") }}
          </p>
        </div>
      </div>

      <button type="button"
        class="hidden h-10 min-w-0 flex-1 items-center justify-between gap-3 rounded-lg border border-[#e9e5f1] bg-[#faf9fd] px-3 text-left text-xs text-gray-500 hover:border-[#c9bddf] sm:flex"
        ref="desktopSearchButton"
        :aria-label="t('Open HRMS search')">
        <span class="flex min-w-0 items-center gap-2 truncate">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          {{ t("Search employees, records...") }}
        </span>
        <kbd class="shrink-0 rounded border border-[#e9e5f1] bg-white px-1.5 py-0.5 text-[10px]">Ctrl+K</kbd>
      </button>
      <button type="button"
        class="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-[#e9e5f1] text-[#625c70] hover:bg-purple-50 hover:text-[#453D89] sm:hidden"
        ref="mobileSearchButton"
        :aria-label="t('Open HRMS search')">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
      </button>

      <div class="relative shrink-0">
        <button type="button"
          class="grid h-10 w-10 place-items-center rounded-lg border border-[#e9e5f1] text-[#625c70] hover:bg-purple-50 hover:text-[#453D89]"
          role="switch" :aria-checked="isDarkTheme"
          :aria-label="t(isDarkTheme ? 'Switch to light theme' : 'Switch to dark theme')"
          :title="t(isDarkTheme ? 'Switch to light theme' : 'Switch to dark theme')" @click="toggleTheme">
          <svg v-if="isDarkTheme" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
            aria-hidden="true">
            <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
            aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
          </svg>
        </button>
        <p v-if="themeError"
          class="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-red-200 bg-white p-2 text-xs text-red-600 shadow-lg"
          role="alert">{{ themeError }}</p>
      </div>

      <div ref="notificationsMenu" class="relative shrink-0">
        <button type="button"
          class="relative grid h-10 w-10 place-items-center rounded-lg text-[#625c70] hover:bg-purple-50 hover:text-[#453D89]"
          :aria-label="t('Notifications')" :aria-expanded="notificationsOpen" @click="toggleNotifications">
          <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>
          <span v-if="unreadCount"
            class="absolute right-0.5 top-0.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-[#C8499A] px-1 text-[9px] font-bold text-white">
            {{ unreadCount > 99 ? "99+" : unreadCount }}
          </span>
        </button>
        <section v-if="notificationsOpen"
          class="fixed left-3 right-3 top-[var(--navbar-bottom)] z-50 max-h-[calc(100dvh_-_var(--navbar-bottom)_-_0.75rem)] overflow-y-auto rounded-xl border border-[#e9e5f1] bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:max-h-none sm:w-80 sm:max-w-[calc(100vw-2rem)]"
          :style="{ '--navbar-bottom': `${notificationPanelTop}px` }"
          :aria-label="t('Notifications')">
          <div class="flex items-center justify-between border-b border-[#eeeaf5] px-4 py-3">
            <h2 class="text-sm font-bold">{{ t("Notifications") }}</h2>
            <div class="flex items-center gap-3">
              <button v-if="unreadCount" type="button" class="text-[10px] font-bold text-[#453D89]"
                @click="markAllNotificationsRead">{{ t("Mark all read") }}</button>
              <button type="button" class="grid h-8 w-8 place-items-center rounded-md text-gray-500 hover:bg-purple-50"
                :aria-label="t('Close notifications')" @click="notificationsOpen = false">×</button>
            </div>
          </div>
          <div class="max-h-80 overflow-y-auto">
            <p v-if="notificationsLoading" class="p-4 text-xs text-gray-500">{{ t("Loading notifications...") }}</p>
            <p v-else-if="!notifications.length" class="p-4 text-xs text-gray-500">{{ t("No notifications to show.") }}</p>
            <button v-for="notification in notifications" :key="notification.name" type="button"
              class="block w-full border-b border-[#f2eff7] px-4 py-3 text-left last:border-0 hover:bg-[#faf9fd]"
              @click="openNotification(notification)">
              <span class="flex items-start gap-2">
                <span class="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                  :class="isRead(notification) ? 'bg-gray-200' : 'bg-[#C8499A]'"></span>
                <span class="min-w-0">
                  <strong class="block truncate text-xs">{{ notification.subject || t("Notification") }}</strong>
                  <span class="mt-1 block text-[10px] leading-4 text-gray-600">{{ notificationMessage(notification) }}</span>
                  <span class="mt-1 block text-[9px] text-gray-400">{{ notification.creation }}</span>
                </span>
              </span>
            </button>
          </div>
        </section>
      </div>

      <div ref="profileMenu" class="relative shrink-0">
        <button type="button" class="flex min-w-0 items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-purple-50"
          :aria-label="t('Administrator menu')" aria-haspopup="menu" :aria-expanded="profileMenuOpen"
          @click="profileMenuOpen = !profileMenuOpen">
          <span class="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-[#faf4fc] text-[10px] font-bold text-[#453D89]">
            <img v-if="userImage" :src="userImage" :alt="profileDisplayName" class="h-full w-full object-cover"
              @error="userImage = ''" />
            <span v-else>{{ profileInitials }}</span>
          </span>
          <span class="hidden max-w-24 truncate text-xs font-semibold sm:block">{{ profileDisplayName }}</span>
          <svg class="hidden text-gray-500 sm:block" xmlns="http://www.w3.org/2000/svg" width="14" height="14"
            viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
            stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div v-if="profileMenuOpen"
          class="absolute right-0 top-full z-50 mt-2 w-[min(15rem,calc(100vw-1.5rem))] rounded-xl border border-[#e9e5f1] bg-white p-2 shadow-xl"
          role="menu" :aria-label="t('Administrator options')">
          <div class="flex items-start justify-between border-b border-[#eeeaf5] px-3 py-2">
            <div class="min-w-0">
              <p class="truncate text-xs font-bold text-[#25213a]">{{ profileDisplayName }}</p>
              <p class="mt-1 truncate text-[10px] text-gray-500">{{ loggedUser }}</p>
            </div>
            <button type="button" class="grid h-8 w-8 shrink-0 place-items-center rounded-md text-gray-500 hover:bg-purple-50"
              :aria-label="t('Close administrator menu')" @click="profileMenuOpen = false">×</button>
          </div>
          <button v-for="item in profileMenuItems" :key="item.label" type="button"
            class="w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-[#453D89] hover:bg-purple-50"
            role="menuitem" @click="item.action">{{ t(item.label) }}</button>
          <button type="button"
            class="w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
            role="menuitem" @click="signOut">{{ t("Sign out") }}</button>
        </div>
      </div>

      <button v-if="!isEmployee" type="button"
        class="hidden shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#453D89] to-[#C8499A] px-3 py-2 text-xs font-bold text-white shadow-sm hover:brightness-105 sm:flex"
        @click="createEmployee">
        <span class="text-base leading-none">+</span>
        {{ t("New Employee") }}
      </button>
    </div>
  </header>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import DemoEnvironmentBanner from "./DemoEnvironmentBanner.vue";
import { openDeskTranslator } from "../utils/deskTranslator.js";

function t(text) {
  return window.frappe?._ ? window.frappe._(text) : text;
}

const loggedUser = ref(window.frappe?.session?.user || "");
const userFullName = ref("");
const userImage = ref("");
const employeeRoles = ref([]);
const employeeRecord = ref(false);
const workspaceMenuOpen = ref(false);
const workspaceMenuItems = ref([]);
const profileMenuOpen = ref(false);
const notificationsOpen = ref(false);
const notifications = ref([]);
const unreadCount = ref(0);
const notificationsLoading = ref(false);
const notificationPanelTop = ref(64);
const themeError = ref("");
const navbarHeader = ref(null);
const desktopSearchButton = ref(null);
const mobileSearchButton = ref(null);
const workspaceMenu = ref(null);
const profileMenu = ref(null);
const notificationsMenu = ref(null);
const themeMode = ref(
  document.documentElement.getAttribute("data-theme-mode") === "dark" ||
    document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light"
);
const isDarkTheme = computed(() => themeMode.value === "dark");
const profileDisplayName = computed(() => userFullName.value || loggedUser.value || t("Administrator"));
const profileInitials = computed(() => profileDisplayName.value.trim().slice(0, 1).toUpperCase() || "U");
const isEmployee = computed(() => {
  const isAdmin = loggedUser.value === "Administrator" || employeeRoles.value.includes("system manager");
  const isHR = employeeRoles.value.some((role) =>
    ["hr manager", "hr user", "employee manager"].includes(role)
  );
  return employeeRecord.value && !isAdmin && !isHR;
});
const profileMenuItems = computed(() => [
  { label: "Profile", action: openUserProfile },
  { label: "Translator", action: openTranslator },
  { label: "Settings", action: openHrSettings },
]);

function openRoute(route) {
  if (route) window.location.href = route;
}

function setMobileSidebarDomState(container, expanded) {
  container.classList.toggle("expanded", expanded);
  const sidebar = window.frappe?.app?.sidebar;
  if (sidebar && "sidebar_expanded" in sidebar) sidebar.sidebar_expanded = expanded;
  try {
    localStorage.setItem("sidebar-expanded", String(expanded));
  } catch {
    // The sidebar still works when browser storage is unavailable.
  }
  document.body.style.overflow = expanded ? "hidden" : "";
  const mainSection = document.querySelector(".main-section");
  if (mainSection) mainSection.style.overflow = expanded ? "hidden" : "";

  const overlay = container.querySelector(".overlay");
  if (overlay && !overlay.dataset.dashboardCloseBound) {
    overlay.dataset.dashboardCloseBound = "1";
    overlay.addEventListener("click", () => setMobileSidebarDomState(container, false));
  }
}

function toggleMobileSidebar() {
  const container = document.querySelector(".body-sidebar-container");
  console.info("[HRMS sidebar] hamburger clicked", {
    sidebarContainerFound: Boolean(container),
    expandedBeforeClick: container?.classList.contains("expanded") ?? null,
    frappeSidebarAvailable: typeof window.frappe?.app?.sidebar?.toggle_width === "function",
  });

  const nativeToggle = document.querySelector(
    ".body-sidebar .collapse-sidebar-link.sidebar-toggle-btn"
  );
  if (nativeToggle) {
    console.info("[HRMS sidebar] using Frappe's native sidebar toggle");
    nativeToggle.click();
    requestAnimationFrame(() => console.info("[HRMS sidebar] state after native toggle", {
      expanded: container?.classList.contains("expanded") ?? null,
    }));
    return;
  }

  const sidebar = window.frappe?.app?.sidebar;
  if (typeof sidebar?.toggle_width === "function") {
    const expandedBefore = container?.classList.contains("expanded") ?? false;
    console.info("[HRMS sidebar] using frappe.app.sidebar.toggle_width()");
    sidebar.toggle_width();
    sidebar.prevent_scroll?.();
    requestAnimationFrame(() => {
      let expanded = container?.classList.contains("expanded") ?? null;
      console.info("[HRMS sidebar] state after API toggle", { expanded });
      if (container && expanded === expandedBefore) {
        console.warn("[HRMS sidebar] Frappe API did not change the DOM state; applying the requested state directly");
        setMobileSidebarDomState(container, !expandedBefore);
        expanded = container.classList.contains("expanded");
        console.info("[HRMS sidebar] state after direct state sync", { expanded });
      }
    });
    return;
  }

  if (container) {
    const expanded = !container.classList.contains("expanded");
    console.info("[HRMS sidebar] using direct DOM fallback", { expanded });
    setMobileSidebarDomState(container, expanded);
    requestAnimationFrame(() => console.info("[HRMS sidebar] state after DOM fallback", {
      expanded: container.classList.contains("expanded"),
    }));
    return;
  }

  const fallbackToggle = document.querySelector(".sidebar-toggle-btn, [data-toggle-sidebar]");
  if (fallbackToggle) {
    console.info("[HRMS sidebar] using alternate Desk toggle", fallbackToggle);
    fallbackToggle.click();
  } else {
    console.error("[HRMS sidebar] no sidebar container or Frappe toggle was found");
  }
}

function loadWorkspaceMenu() {
  const links = document.querySelectorAll(
    ".body-sidebar-container .sidebar-items .standard-sidebar-item > a.item-anchor[href]"
  );
  workspaceMenuItems.value = Array.from(links)
    .map((link) => ({
      href: link.getAttribute("href"),
      label: link.querySelector(".sidebar-item-label")?.textContent?.trim(),
    }))
    .filter((item) => item.href && item.label);
}

function openWorkspaceRoute(route) {
  workspaceMenuOpen.value = false;
  openRoute(route);
}

function openGlobalSearch() {
  const frappe = window.frappe;
  const isAwesomeBarOpen = () =>
    Boolean(document.querySelector("#navbar-search")?.closest(".modal")?.classList.contains("show"));
  const wasAwesomeBarOpen = isAwesomeBarOpen();
  const searchButton = Array.from(
    document.querySelectorAll("#navbar-modal-search, #desktop-navbar-modal-search, .navbar-modal-search-mobile")
  ).find((button) => button.getClientRects().length > 0 && !button.disabled);

  if (searchButton) {
    searchButton.click();
    if (wasAwesomeBarOpen || isAwesomeBarOpen()) return;
  }

  const openAwesomebar = frappe?.search?.open_awesomebar_from_global_search_shortcut;
  if (typeof openAwesomebar === "function") {
    openAwesomebar();
    if (wasAwesomeBarOpen || isAwesomeBarOpen()) return;
  }

  if (frappe?.ui?.keys?.handlers?.["ctrl+k"]?.length) {
    const isMac = frappe.utils?.is_mac?.() === true;
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        code: "KeyK",
        keyCode: 75,
        which: 75,
        bubbles: true,
        cancelable: true,
        ctrlKey: !isMac,
        metaKey: isMac,
      })
    );
    if (wasAwesomeBarOpen || isAwesomeBarOpen()) return;
  }

  const globalSearch = frappe?.searchdialog?.search;
  if (typeof globalSearch?.open_global_search_dialog === "function") {
    globalSearch.open_global_search_dialog();
    return;
  }

  console.error("Frappe's global search control is not available.");
}

function setupDeskSearch() {
  const searchButtons = [desktopSearchButton.value, mobileSearchButton.value].filter(Boolean);
  searchButtons.forEach((button) => button.addEventListener("click", openGlobalSearch));
}

function eventIsInside(event, element) {
  return Boolean(element && (event.composedPath?.().includes(element) || element.contains(event.target)));
}

function handleClickOutside(event) {
  if (workspaceMenuOpen.value && !eventIsInside(event, workspaceMenu.value)) workspaceMenuOpen.value = false;
  if (profileMenuOpen.value && !eventIsInside(event, profileMenu.value)) profileMenuOpen.value = false;
  if (notificationsOpen.value && !eventIsInside(event, notificationsMenu.value)) notificationsOpen.value = false;
}

function handleKeydown(event) {
  if (event.key !== "Escape") return;
  workspaceMenuOpen.value = false;
  profileMenuOpen.value = false;
  notificationsOpen.value = false;
}

function updateNotificationPanelTop() {
  notificationPanelTop.value = Math.ceil(navbarHeader.value?.getBoundingClientRect().bottom ?? 56) + 8;
}

async function toggleTheme() {
  const theme = isDarkTheme.value ? "light" : "dark";
  if (typeof window.frappe?.xcall !== "function") {
    themeError.value = t("Theme switching is unavailable.");
    console.error("Frappe theme switching is not available.");
    return;
  }
  const previousTheme = themeMode.value;
  themeError.value = "";
  themeMode.value = theme;
  document.documentElement.setAttribute("data-theme-mode", theme);
  document.getElementById("hrms-dashboard-global-navbar-host")?.setAttribute("data-theme", theme);
  try {
    await window.frappe.xcall("frappe.core.doctype.user.user.switch_theme", {
      theme: theme === "dark" ? "Dark" : "Light",
    });
  } catch (error) {
    console.error("Could not change dashboard theme:", error);
    themeMode.value = previousTheme;
    document.documentElement.setAttribute("data-theme-mode", previousTheme);
    document.getElementById("hrms-dashboard-global-navbar-host")?.setAttribute("data-theme", previousTheme);
    themeError.value = t("Unable to change the theme. Please try again.");
  }
}

function apiUrl(doctype, params = {}) {
  const url = new URL(`/api/resource/${encodeURIComponent(doctype)}`, window.location.origin);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, typeof value === "string" ? value : JSON.stringify(value));
  });
  return url;
}

async function fetchResource(url, options = {}) {
  const headers = { Accept: "application/json", ...(options.headers || {}) };
  if (options.method && options.method !== "GET") {
    headers["Content-Type"] = "application/json";
    if (window.frappe?.csrf_token) headers["X-Frappe-CSRF-Token"] = window.frappe.csrf_token;
  }
  const response = await fetch(url, { credentials: "same-origin", ...options, headers });
  const payload = await response.json();
  if (!response.ok || payload.exc) {
    throw new Error(payload.exception || payload.message || `Request failed (${response.status})`);
  }
  return payload;
}

async function loadProfile() {
  if (!loggedUser.value || loggedUser.value === "Guest") return;
  try {
    const userUrl = new URL(
      `/api/resource/User/${encodeURIComponent(loggedUser.value)}`,
      window.location.origin
    );
    userUrl.searchParams.set("fields", JSON.stringify(["full_name", "user_image"]));
    const user = await fetchResource(userUrl.toString());
    userFullName.value = user.data?.full_name || "";
    userImage.value = user.data?.user_image || "";
  } catch (error) {
    console.warn("Could not load user profile:", error);
  }

  const roles = window.frappe?.boot?.user?.roles;
  employeeRoles.value = Array.isArray(roles) ? roles.map((role) => String(role).toLowerCase()) : [];
  try {
    const result = await fetchResource(apiUrl("Employee", {
      fields: ["name"],
      filters: [["user_id", "=", loggedUser.value]],
      limit_page_length: 1,
    }));
    employeeRecord.value = Boolean(result.data?.[0]?.name);
  } catch (error) {
    console.warn("Could not load linked Employee:", error);
  }
}

function isRead(notification) {
  return notification?.read === 1 || notification?.read === true || notification?.read === "1";
}

function notificationMessage(notification) {
  const content = notification.email_content || notification.message || "";
  if (!content) return t("You have a new notification.");
  const plain = String(content).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return plain.length > 120 ? `${plain.slice(0, 117)}...` : plain;
}

async function loadNotifications() {
  if (!loggedUser.value || loggedUser.value === "Guest") return;
  notificationsLoading.value = true;
  try {
    const result = await fetchResource(apiUrl("Notification Log", {
      fields: ["name", "subject", "email_content", "creation", "read", "document_type", "document_name", "type"],
      filters: [["for_user", "=", loggedUser.value]],
      order_by: "creation desc",
      limit_page_length: 30,
    }));
    notifications.value = result.data || [];
    unreadCount.value = notifications.value.filter((item) => !isRead(item)).length;
  } catch (error) {
    console.error("Could not load notifications. Check Notification Log permissions and fields:", error);
  } finally {
    notificationsLoading.value = false;
  }
}

async function toggleNotifications() {
  const opening = !notificationsOpen.value;
  if (opening) updateNotificationPanelTop();
  notificationsOpen.value = opening;
  if (opening) await loadNotifications();
}

async function markNotificationRead(notification) {
  if (!notification?.name || isRead(notification)) return;
  try {
    await fetchResource(`/api/resource/Notification%20Log/${encodeURIComponent(notification.name)}`, {
      method: "PUT",
      body: JSON.stringify({ read: 1 }),
    });
    notification.read = 1;
    unreadCount.value = notifications.value.filter((item) => !isRead(item)).length;
  } catch (error) {
    console.error("Could not mark notification as read:", error);
  }
}

async function markAllNotificationsRead() {
  for (const notification of notifications.value.filter((item) => !isRead(item))) {
    await markNotificationRead(notification);
  }
}

async function openNotification(notification) {
  await markNotificationRead(notification);
  notificationsOpen.value = false;
  if (notification.document_type && notification.document_name) {
    openRoute(`/app/${notification.document_type.toLowerCase().replace(/\s+/g, "-")}/${encodeURIComponent(notification.document_name)}`);
  }
}

function closeProfileMenu() {
  profileMenuOpen.value = false;
}

function openUserProfile() {
  closeProfileMenu();
  if (typeof window.frappe?.set_route !== "function") {
    console.error("Frappe routing is not available.");
    return;
  }
  window.frappe.set_route("Form", "User", loggedUser.value);
}

function openHrSettings() {
  closeProfileMenu();
  if (typeof window.frappe?.set_route !== "function") {
    console.error("Frappe routing is not available.");
    return;
  }
  window.frappe.set_route("Form", "HR Settings", "HR Settings");
}

function openTranslator() {
  closeProfileMenu();
  openDeskTranslator().catch((error) => console.error("Could not open Desk Translator:", error));
}

function signOut() {
  closeProfileMenu();
  if (typeof window.frappe?.app?.logout !== "function") {
    console.error("Frappe logout is not available.");
    return;
  }
  window.frappe.app.logout();
}

function createEmployee() {
  if (typeof window.frappe?.new_doc !== "function") {
    console.error("Frappe's new document action is not available.");
    return;
  }
  window.frappe.new_doc("Employee");
}

let notificationTimer;
onMounted(() => {
  setupDeskSearch();
  loadWorkspaceMenu();
  loadProfile();
  loadNotifications();
  document.addEventListener("click", handleClickOutside, true);
  document.addEventListener("keydown", handleKeydown);
  window.addEventListener("resize", updateNotificationPanelTop);
  notificationTimer = window.setInterval(() => {
    if (!notificationsOpen.value) loadNotifications();
  }, 60000);
});

onBeforeUnmount(() => {
  window.clearInterval(notificationTimer);
  [desktopSearchButton.value, mobileSearchButton.value].filter(Boolean).forEach((button) => {
    button.removeEventListener("click", openGlobalSearch);
  });
  document.removeEventListener("click", handleClickOutside, true);
  document.removeEventListener("keydown", handleKeydown);
  window.removeEventListener("resize", updateNotificationPanelTop);
});
</script>

<style>
:host([data-theme="dark"]) header {
  color-scheme: dark;
  background-color: rgb(33 31 43 / 95%);
  border-color: #383544;
  color: #eceaf2;
}

:host([data-theme="dark"]) header .bg-white {
  background-color: #211f2b;
}

:host([data-theme="dark"]) header .bg-\[\#faf9fd\] {
  background-color: #292633;
}

:host([data-theme="dark"]) header [class*="border-[#e9e5f1]"],
:host([data-theme="dark"]) header [class*="border-[#eeeaf5]"],
:host([data-theme="dark"]) header [class*="border-[#f2eff7]"] {
  border-color: #383544;
}
</style>
