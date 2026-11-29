import { z } from 'zod';

const text = z.string().trim().max(5000).nullable();
const title = z.string().trim().min(1, 'A name or title is required').max(200);
const date = z.iso.date().nullable();
export const medicationSchema = z.object({ medicine_name: title, generic_name: text.optional(), strength: text.optional(), dosage: text, frequency: text, instructions: text, start_date: date, end_date: date, expiry_date: date, stock: z.number().int().min(0).nullable() }).strict().refine(v => !v.start_date || !v.end_date || v.end_date >= v.start_date, 'End date must not precede start date');
export const reminderSchema = z.object({ medication_id: z.uuid(), reminder_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).refine(v => Number(v.slice(0,2)) < 24 && Number(v.slice(3,5)) < 60, 'Invalid reminder time'), reminder_days: z.array(z.number().int().min(0).max(6)).min(1), is_active: z.boolean(), dose: text, start_date: date.optional(), end_date: date.optional(), timezone: z.string().max(100).refine(v => { try { new Intl.DateTimeFormat("en", { timeZone: v }); return true; } catch { return false; } }, "Invalid time zone").optional() }).strict().refine(v => !v.start_date || !v.end_date || v.end_date >= v.start_date, 'End date must not precede start date');
export const prescriptionSchema = z.object({ title, file_path: text, extracted_text: text, status: z.enum(['unverified', 'verified']) }).strict();
export const recordSchema = z.object({ record_type: title, title, description: text, record_date: z.iso.date(), file_path: text }).strict();
export const appointmentSchema = z.object({ title, doctor_name: text, appointment_date: z.iso.datetime({ offset: true }), notes: text, status: z.enum(['scheduled','completed','cancelled']) }).strict();
export const saveSchema = z.discriminatedUnion('table', [
  z.object({ table: z.literal('medications'), id: z.uuid().optional(), values: medicationSchema }),
  z.object({ table: z.literal('medicine_reminders'), id: z.uuid().optional(), values: reminderSchema }),
  z.object({ table: z.literal('prescriptions'), id: z.uuid().optional(), values: prescriptionSchema }),
  z.object({ table: z.literal('health_records'), id: z.uuid().optional(), values: recordSchema }),
  z.object({ table: z.literal('appointments'), id: z.uuid().optional(), values: appointmentSchema }),
]);
export const tableSchema = z.enum(['medications','medicine_reminders','prescriptions','health_records','appointments']);
export type HealthTable = z.infer<typeof tableSchema>;
export type SaveInput = z.infer<typeof saveSchema>;
export function localDate(now = new Date()) { return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`; }
export function validateDocument(file: { size: number; type: string }) {
  if (file.size > 10 * 1024 * 1024) throw new Error('Documents must be 10 MB or smaller.');
  if (!['application/pdf','image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Choose a PDF, JPG, PNG, or WebP document.');
}
export const signupSchema = z.object({ full_name: title, email: z.email(), password: z.string().min(8, 'Use at least 8 characters'), confirmation: z.string() }).refine(v => v.password === v.confirmation, { path: ['confirmation'], message: 'Passwords do not match' });