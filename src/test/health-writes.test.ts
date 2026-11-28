import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SaveInput } from '@/lib/health-schemas';

const mocks = vi.hoisted(() => {
  const query = { insert: vi.fn(), update: vi.fn(), eq: vi.fn(), select: vi.fn(), single: vi.fn() };
  for (const fn of [query.insert, query.update, query.eq, query.select]) fn.mockReturnValue(query);
  return { query, from: vi.fn().mockReturnValue(query), userId: '11111111-1111-4111-8111-111111111111' };
});

// Exercise the handler independently of the RPC transport and a live account.
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => {
    const builder = {
      middleware: () => builder,
      inputValidator: () => builder,
      handler: (handler: (args: { data: SaveInput; context: { userId: string; supabase: { from: typeof mocks.from } } }) => unknown) =>
        (args: { data: SaveInput }) => handler({ data: args.data, context: { userId: mocks.userId, supabase: { from: mocks.from } } }),
    };
    return builder;
  },
}));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));

import { saveHealth } from '@/lib/health.functions';

const recordId = '22222222-2222-4222-8222-222222222222';
const examples: SaveInput[] = [
  { table: 'medications', values: { medicine_name: 'User-entered medicine', dosage: null, frequency: null, instructions: null, start_date: null, end_date: null, expiry_date: null, stock: null } },
  { table: 'medicine_reminders', values: { medication_id: recordId, reminder_time: '09:00', reminder_days: [1, 3], is_active: true, dose: null } },
  { table: 'prescriptions', values: { title: 'Original prescription', file_path: null, extracted_text: null, status: 'unverified' } },
  { table: 'health_records', values: { title: 'User-entered reading', record_type: 'Reading', description: null, record_date: '2026-11-28', file_path: null } },
  { table: 'appointments', values: { title: 'Follow-up', doctor_name: null, appointment_date: '2026-11-28T09:00:00Z', notes: null, status: 'scheduled' } },
];

beforeEach(() => {
  vi.clearAllMocks();
  mocks.query.single.mockResolvedValue({ data: { id: recordId }, error: null });
});

describe('Health write dispatch', () => {
  for (const example of examples) {
    it(`inserts ${example.table} with its own values and authenticated owner`, async () => {
      const result = await saveHealth({ data: example });
      expect(mocks.from).toHaveBeenCalledWith(example.table);
      expect(mocks.query.insert).toHaveBeenCalledWith({ ...example.values, user_id: mocks.userId });
      expect(mocks.query.update).not.toHaveBeenCalled();
      expect(result).toEqual({ id: recordId });
    });

    it(`updates ${example.table} by both record ID and authenticated owner`, async () => {
      await saveHealth({ data: { ...example, id: recordId } });
      expect(mocks.from).toHaveBeenCalledWith(example.table);
      expect(mocks.query.update).toHaveBeenCalledWith({ ...example.values, user_id: mocks.userId });
      expect(mocks.query.eq.mock.calls).toEqual([['id', recordId], ['user_id', mocks.userId]]);
      expect(mocks.query.insert).not.toHaveBeenCalled();
    });
  }

  it('reports a failed database write instead of returning success', async () => {
    mocks.query.single.mockResolvedValue({ data: null, error: { message: 'Write rejected' } });
    const example = examples[0];
    if (!example) throw new Error('Missing medication fixture');
    await expect(saveHealth({ data: example })).rejects.toThrow('Unable to save: Write rejected');
  });
});