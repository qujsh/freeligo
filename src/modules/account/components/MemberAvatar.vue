<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { UserRound } from "lucide-vue-next";
const props = withDefaults(
  defineProps<{
    src?: string;
    name?: string;
    size?: number;
    initialLength?: number;
  }>(),
  { src: "", name: "", size: 40, initialLength: 1 },
);
const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const initials = computed(() => {
  if (props.initialLength === 1) return Array.from(props.name)[0] ?? "";

  const nickname = props.name.trim();
  if (!nickname) return "成员";
  if (/^[a-z]+(?:[\s-]+[a-z]+)+$/i.test(nickname)) {
    return nickname
      .split(/[\s-]+/)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("");
  }
  return Array.from(segmenter.segment(nickname), ({ segment }) => segment)
    .filter((segment) => segment.trim())
    .slice(0, 2)
    .join("")
    .toUpperCase();
});
const failed = ref(false);
watch(
  () => props.src,
  () => {
    failed.value = false;
  },
);
</script>
<template>
  <span
    class="member-avatar"
    :style="{ '--member-avatar-base-size': `${size || 40}px` }"
  >
    <img v-if="src && !failed" :src="src" alt="头像" @error="failed = true" />
    <span v-else-if="initials">{{ initials }}</span>
    <UserRound v-else :size="(size || 40) * 0.48" />
  </span>
</template>
<style scoped>
.member-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 50%;
  background: #f4eee8;
  color: #92634c;
  width: var(--member-avatar-size, var(--member-avatar-base-size));
  height: var(--member-avatar-size, var(--member-avatar-base-size));
  font: 500
    calc(var(--member-avatar-size, var(--member-avatar-base-size)) * 0.35)/1
    sans-serif;
  overflow: hidden;
}
.member-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
