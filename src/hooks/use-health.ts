import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth-context';
import { loadHealth, saveHealth, deleteHealth, setDoseStatus, saveProfile } from '@/lib/health.functions';
export function useHealth(enabled = true) {
  const { user } = useAuth();
  const load = useServerFn(loadHealth);
  return useQuery({ queryKey: ['health', user?.id], queryFn: () => load(), enabled: enabled && !!user, retry: false });
}
export function useHealthActions() {
  const client = useQueryClient();
  const save = useServerFn(saveHealth), remove = useServerFn(deleteHealth), dose = useServerFn(setDoseStatus), profile = useServerFn(saveProfile);
  const options = { onSuccess: async () => { await client.invalidateQueries({ queryKey: ['health'] }); }, onError: (e: Error) => toast.error(e.message) };
  return { save: useMutation({ mutationFn: (data: Parameters<typeof saveHealth>[0]['data']) => save({ data }), ...options }), remove: useMutation({ mutationFn: (data: Parameters<typeof deleteHealth>[0]['data']) => remove({ data }), ...options }), dose: useMutation({ mutationFn: (data: Parameters<typeof setDoseStatus>[0]['data']) => dose({ data }), ...options }), profile: useMutation({ mutationFn: (data: Parameters<typeof saveProfile>[0]['data']) => profile({ data }), ...options }) };
}