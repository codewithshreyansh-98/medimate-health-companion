import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { pageHead } from '@/lib/seo';
export const Route = createFileRoute('/reset-password')({ head:() => pageHead('Reset password','Set a new password for your MediMate account.'), component:ResetPassword });
function ResetPassword() {
  const [ready,setReady] = useState(false), [busy,setBusy] = useState(false), [message,setMessage] = useState(''), [done,setDone] = useState(false);
  useEffect(() => { const recovery = window.location.hash.includes('type=recovery'); void supabase.auth.getUser().then(({ data,error }) => { setReady(recovery && !!data.user && !error); if (!recovery || error) setMessage('Open the password-reset link from your email. Request a fresh link if it expired.'); }); }, []);
  async function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setBusy(true); const f = new FormData(e.currentTarget), password = String(f.get('password') ?? ''); if (password.length<8 || password!==f.get('confirmation')) { setMessage('Use at least 8 characters and matching passwords.'); setBusy(false); return; } const { error } = await supabase.auth.updateUser({ password }); setMessage(error ? error.message : 'Password updated.'); setDone(!error); setBusy(false); }
  return <main className="mx-auto max-w-md space-y-5 px-6 py-20"><h1 className="text-2xl font-bold">Reset password</h1>{ready && !done && <form onSubmit={submit} className="space-y-4"><Label htmlFor="new-password">New password</Label><Input id="new-password" name="password" type="password" minLength={8} required autoComplete="new-password"/><Label htmlFor="confirm-password">Confirm password</Label><Input id="confirm-password" name="confirmation" type="password" minLength={8} required autoComplete="new-password"/><Button disabled={busy}>{busy ? 'Saving…' : 'Update password'}</Button></form>}<p role="status">{message}</p><Button asChild variant="outline"><Link to="/auth">Back to sign in</Link></Button></main>;
}
