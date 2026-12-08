<template>
  <div
    role="note"
    class="flex min-h-8 w-full flex-wrap items-center justify-center gap-x-1.5 px-3 py-1 text-center text-[10px] leading-4 sm:text-xs"
    :class="isDarkTheme ? 'border-b border-[#383544] bg-[#292633] text-[#eceaf2]' : 'text-[#25213a]'"
    :style="!isDarkTheme ? { backgroundColor: 'var(--surface-gray-2, #f8f9fa)' } : undefined"
  >
    <span>{{ t("Explore our HRMS demo, not your live workspace. Demo data resets every night.") }}</span>
    <a
      href="https://quantumberg.com/Contact"
      target="_blank"
      rel="noopener noreferrer"
      class="font-bold underline underline-offset-2"
      :class="isDarkTheme ? 'text-[#f1b8df] hover:text-white' : 'text-[#453D89] hover:text-[#C8499A]'"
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
