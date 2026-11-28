import { useSyncExternalStore } from "react";
import { demoReminders, type DoseStatus, type Reminder } from "./demo-data";

let state: Reminder[] = demoReminders;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const reminderStore = {
  setStatus(id: string, status: DoseStatus) {
    state = state.map((r) => (r.id === id ? { ...r, status } : r));
    emit();
  },
  add(r: Reminder) {
    state = [...state, r].sort((a, b) => a.time.localeCompare(b.time));
    emit();
  },
  remove(id: string) {
    state = state.filter((r) => r.id !== id);
    emit();
  },
};

export function useReminders() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => state,
    () => demoReminders,
  );
}
