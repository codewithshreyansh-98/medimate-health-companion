import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { registrationHeaders,registrationValues,type Registration } from './registration-report';
export async function syncRegistrations(rows:Registration[]) {
  const setting=await supabaseAdmin.from('integration_settings').select('spreadsheet_id,privacy_confirmed').eq('id','registration_sheet').single();
  if(setting.error) throw new Error(setting.error.message);
  if(!setting.data.privacy_confirmed) return { synced:0,blocked:'Spreadsheet transfers are disabled until an administrator confirms Restricted sharing.' };
  const key=process.env['LOVABLE_API_KEY'],connectionKey=process.env['GOOGLE_SHEETS_API_KEY']; if(!key || !connectionKey) return { synced:0,blocked:'Google Sheets is not configured.' };
  if(!rows.length) return { synced:0,blocked:null };
  const response=await fetch(`https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${setting.data.spreadsheet_id}/values:batchUpdate`,{ method:'POST',headers:{ Authorization:`Bearer ${key}`,'X-Connection-Api-Key':connectionKey,'Content-Type':'application/json' },body:JSON.stringify({ valueInputOption:'RAW',data:[{ range:"'Sheet1'!A1:F1",values:[registrationHeaders] },...rows.map(row => ({ range:`'Sheet1'!A${row.sheet_row}:F${row.sheet_row}`,values:[registrationValues(row)] }))] }) });
  if(!response.ok) { const body=await response.text();console.error('Sheets synchronization failed',response.status,body);throw new Error(`Google Sheets (${response.status}): ${body}`); }
  const marked=await supabaseAdmin.from('registration_records').update({ sheets_synced_at:new Date().toISOString() }).in('user_id',rows.map(r => r.user_id)); if(marked.error) throw new Error(marked.error.message);return { synced:rows.length,blocked:null };
}
