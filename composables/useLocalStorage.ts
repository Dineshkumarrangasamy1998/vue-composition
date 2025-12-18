import { ref, watch, Ref } from 'vue';

export function useLocalStorage<T>(key: string, initialValue: T): Ref<T> {
  const stored = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  const value = ref<T>(stored ? JSON.parse(stored) as T : initialValue);

  watch(
    value,
    (newVal) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(newVal));
      } catch {
        // Handle the error, e.g., by showing a notification to the user
      }
    },
    { deep: true }
  );

  return value;
}
