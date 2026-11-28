import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { saveSchema, tableSchema } from './health-schemas';

export const loadHealth = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = context.supabase;
  const [profile, medications, reminders, prescriptions, records, appointments] = await Promise.all([
    db.from('profiles').select('*').eq('id', context.userId).single(),
    db.from('medications').select('*', { count: 'exact' }).eq('user_id', context.userId).order('created_at', { ascending: false }).limit(100),
    db.from('medicine_reminders').select('*', { count: 'exact' }).eq('user_id', context.userId).order('reminder_time').limit(100),
    db.from('prescriptions').select('*', { count: 'exact' }).eq('user_id', context.userId).order('created_at', { ascending: false }).limit(100),
    db.from('health_records').select('*', { count: 'exact' }).eq('user_id', context.userId).order('record_date', { ascending: false }).limit(100),
    db.from('appointments').select('*', { count: 'exact' }).eq('user_id', context.userId).order('appointment_date').limit(100),
  ]);
  for (const result of [profile, medications, reminders, prescriptions, records, appointments]) if (result.error) throw new Error(`Unable to load your records: ${result.error.message}`);
  return { profile: profile.data, medications: medications.data ?? [], reminders: reminders.data ?? [], prescriptions: prescriptions.data ?? [], records: records.data ?? [], appointments: appointments.data ?? [], counts: { medications: medications.count ?? 0, reminders: reminders.count ?? 0, prescriptions: prescriptions.count ?? 0, records: records.count ?? 0, appointments: appointments.count ?? 0 } };
});

export const saveHealth = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(saveSchema).handler(async ({ data, context }) => {
  if ((data.table === 'health_records' || data.table === 'prescriptions') && data.values.file_path && !data.values.file_path.startsWith(`${context.userId}/`)) throw new Error('Document does not belong to your account');
  const values = { ...data.values, user_id: context.userId };
  const result = data.id
    ? await context.supabase.from(data.table).update(values).eq('id', data.id).eq('user_id', context.userId).select('id').single()
    : await context.supabase.from(data.table).insert(values).select('id').single();
  if (result.error) throw new Error(`Unable to save: ${result.error.message}`);
  return result.data;
});

export const deleteHealth = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ table: tableSchema, id: z.uuid() })).handler(async ({ data, context }) => {
  const result = await context.supabase.from(data.table).delete().eq('id',data.id).eq('user_id',context.userId).select('id').single();
  if (result.error) throw new Error(`Unable to delete: ${result.error.message}`);
  return { ok: true };
});

export const saveProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ full_name: z.string().trim().min(1).max(200), avatar_url: z.union([z.literal(''), z.url().refine(v => v.startsWith('https://'), 'Use an HTTPS image URL')]) })).handler(async ({ data, context }) => {
  const result = await context.supabase.from('profiles').update({ full_name: data.full_name, avatar_url: data.avatar_url || null }).eq('id',context.userId).select('id').single();
  if (result.error) throw new Error(result.error.message);
  return { ok: true };
});

export const setDoseStatus = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.uuid(), status: z.enum(['pending','taken','skipped','snoozed']), date: z.iso.date() })).handler(async ({ data, context }) => {
  const result = await context.supabase.from('medicine_reminders').update({ dose_status: data.status, status_date: data.date, snoozed_until: data.status === 'snoozed' ? new Date(Date.now()+15*60*1000).toISOString() : null }).eq('id',data.id).eq('user_id',context.userId).select('id').single();
  if (result.error) throw new Error(result.error.message);
  return { ok: true };
});