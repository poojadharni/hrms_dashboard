<template>
  <div
    role="note"
    class="flex min-h-8 w-full flex-wrap items-center justify-center gap-x-1.5 px-3 py-1 text-center text-[10px] leading-4 sm:text-xs"
    :class="isDarkTheme ? 'border-b border-[#383544] bg-[#292633] text-[#eceaf2]' : 'bg-gradient-to-r from-[#453D89] to-[#C8499A] text-white'"
  >
    <span>{{ t("Explore our HRMS demo, not your live workspace. Demo data resets every night.") }}</span>
    <a
      href="https://quantumberg.com"
      target="_blank"
      rel="noopener noreferrer"
      class="font-bold underline underline-offset-2"
      :class="isDarkTheme ? 'text-[#f1b8df] hover:text-white' : 'text-white hover:text-white/80'"
    >
      {{ t("Get your own HRMS solution") }}
    </a>
  </div>
</template>

<script setup>
defineProps({
  isDarkTheme: {
    type: Boolean,
    default: false,
  },
});

function t(text) {
  return window.frappe?._ ? window.frappe._(text) : text;
}
</script>
