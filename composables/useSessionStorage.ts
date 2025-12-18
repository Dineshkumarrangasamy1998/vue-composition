import { ref, watch, Ref } from 'vue';

export function useSessionStorage<T>(key: string, initialValue: T): Ref<T> {
  const stored = typeof window !== 'undefined' ? window.sessionStorage.getItem(key) : null;
  const value = ref<T>(stored ? JSON.parse(stored) as T : initialValue);

  watch(
    value,
    (newVal) => {
      try {
        window.sessionStorage.setItem(key, JSON.stringify(newVal));
      } catch {
        // Handle error
      }
    },
    { deep: true }
  );

  return value;
}
