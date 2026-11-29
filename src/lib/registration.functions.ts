import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { registrationHeaders,registrationValues } from './registration-report';
export const isAdministrator=createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => { const r=await context.supabase.rpc('has_role',{ _user_id:context.userId,_role:'admin' });if(r.error) throw new Error(r.error.message);return r.data===true; });
export const loadRegistrations=createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ page:z.number().int().min(0).max(10000) })).handler(async ({ data,context }) => {
 const role=await context.supabase.rpc('has_role',{ _user_id:context.userId,_role:'admin' });if(role.error || !role.data) throw new Error('Administrator access required');
 const [records,setting]=await Promise.all([context.supabase.from('registration_records').select('*',{ count:'exact' }).order('registered_at',{ ascending:false }).range(data.page*100,data.page*100+99),context.supabase.from('integration_settings').select('privacy_confirmed').eq('id','registration_sheet').single()]); if(records.error || setting.error) throw new Error(records.error?.message ?? setting.error?.message);return { records:records.data ?? [],total:records.count ?? 0,privacyConfirmed:setting.data?.privacy_confirmed ?? false };
});
export const configureSheetPrivacy=createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ confirmed:z.boolean() })).handler(async ({ data,context }) => { const role=await context.supabase.rpc('has_role',{ _user_id:context.userId,_role:'admin' });if(role.error || !role.data) throw new Error('Administrator access required');const r=await context.supabase.from('integration_settings').update({ privacy_confirmed:data.confirmed }).eq('id','registration_sheet').select('id').single();if(r.error) throw new Error(r.error.message);return { ok:true }; });
export const syncMyRegistration=createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
 try { const { supabaseAdmin }=await import('@/integrations/supabase/client.server');const { syncRegistrations }=await import('./registration.server');const row=await supabaseAdmin.from('registration_records').select('*').eq('user_id',context.userId).is('sheets_synced_at',null).maybeSingle();if(row.error) throw new Error(row.error.message);return row.data ? await syncRegistrations([row.data]) : { synced:0,blocked:null }; }catch(e){console.error('Non-blocking registration sync',e);return { synced:0,blocked:'Registration is saved securely; spreadsheet synchronization needs attention.' };}
});
export const syncRegistrationBacklog=createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
 const role=await context.supabase.rpc('has_role',{ _user_id:context.userId,_role:'admin' });if(role.error || !role.data) throw new Error('Administrator access required');
 const { supabaseAdmin }=await import('@/integrations/supabase/client.server');const { syncRegistrations }=await import('./registration.server');const rows=await supabaseAdmin.from('registration_records').select('*').is('sheets_synced_at',null).order('sheet_row').limit(100);if(rows.error) throw new Error(rows.error.message);return await syncRegistrations(rows.data ?? []);
});
export const exportRegistrations=createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
 const role=await context.supabase.rpc('has_role',{ _user_id:context.userId,_role:'admin' });if(role.error || !role.data) throw new Error('Administrator access required');
 const ExcelJS=(await import('exceljs')).default; const workbook=new ExcelJS.Workbook(),sheet=workbook.addWorksheet('Registrations');sheet.addRow(registrationHeaders);
 for(let page=0;page<100;page++) { const rows=await context.supabase.from('registration_records').select('*').order('sheet_row').range(page*500,page*500+499);if(rows.error) throw new Error(rows.error.message);for(const r of rows.data ?? []) sheet.addRow(registrationValues(r));if((rows.data?.length ?? 0)<500) break; if(page===99) throw new Error('Export exceeds 50,000 rows. Contact the administrator to split the export.'); }
 sheet.columns.forEach(c => { c.width=28; }); const buffer=await workbook.xlsx.writeBuffer();return { base64:Buffer.from(buffer).toString('base64') };
});
export const deleteMyAccount=createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ confirmation:z.literal('DELETE') })).handler(async ({ context }) => {
 const { supabaseAdmin }=await import('@/integrations/supabase/client.server');const { error }=await supabaseAdmin.auth.admin.deleteUser(context.userId);if(error) throw new Error(error.message);return { ok:true };
});
