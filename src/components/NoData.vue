<template>
  <div
    class="flex flex-col items-center justify-center text-center w-full"
    :class="wrapperHeightClass"
    role="status"
  >
    <div v-if="computedIcon" class="mb-4 text-gray-400" aria-hidden="true">
      <component :is="computedIcon" class="w-12 h-12" />
    </div>
    <p class="text-lg font-medium text-gray-700">
      <slot name="message">{{ message }}</slot>
    </p>
    <p v-if="description" class="mt-2 text-sm text-gray-500 max-w-md">
      <slot name="description">{{ description }}</slot>
    </p>
    <div class="mt-5 flex flex-wrap gap-3" v-if="hasActions">
      <slot name="actions">
        <button
          v-if="showRefresh"
          type="button"
          class="inline-flex items-center rounded bg-blue-600 px-4 py-2 text-white text-sm hover:bg-blue-700 focus:outline-none focus:ring"
          @click="emit('refresh')"
        >
          {{ refreshLabel }}
        </button>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  useSlots,
  withDefaults,
  defineProps,
  defineEmits,
} from "vue";
import type { Component } from "vue";
import { EyeOffIcon } from "../utils/icons";

const props = withDefaults(
  defineProps<{
    message?: string;
    description?: string;
    icon?: string | Component;
    height?: string;
    showRefresh?: boolean;
    refreshLabel?: string;
  }>(),
  {
    message: "No data found",
    description: "",
    icon: "",
    height: "min-h-[220px]",
    showRefresh: false,
    refreshLabel: "Reload",
  }
);

const emit = defineEmits<{
  (event: "refresh"): void;
}>();

const slots = useSlots();
const wrapperHeightClass = computed(() => props.height);
const hasActions = computed(() => props.showRefresh || !!slots.actions);
const computedIcon = computed<Component | null>(() => {
  if (typeof props.icon === "object" && props.icon) return props.icon;
  if (props.icon === "eye-off") return EyeOffIcon;
  return null;
});
</script>

<style scoped></style>
