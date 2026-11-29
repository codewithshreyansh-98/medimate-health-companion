import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/medimate/Logo';
import { supabase } from '@/integrations/supabase/client';
import { signupSchema } from '@/lib/health-schemas';
import { useAuth } from '@/lib/auth-context';
import { pageHead } from '@/lib/seo';
type Search = { mode?: 'signup' | 'forgot' };
export const Route = createFileRoute('/auth')({ validateSearch: (s: Record<string,unknown>): Search => s['mode'] === 'signup' || s['mode'] === 'forgot' ? { mode: s['mode'] } : {}, head: () => pageHead('Sign in', 'Sign in securely or create a private MediMate account.'), component: AuthPage });
function AuthPage() {
  const { mode } = Route.useSearch(); const navigate = useNavigate(); const { user } = useAuth();
  const signup = mode === 'signup', forgot = mode === 'forgot';
  const [busy,setBusy] = useState(false), [error,setError] = useState(''), [notice,setNotice] = useState('');
  useEffect(() => { if (user && !window.location.hash.includes('type=recovery')) void navigate({ to:'/app',replace:true }); }, [user,navigate]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    const form = new FormData(e.currentTarget), email = String(form.get('email') ?? '').trim(), password = String(form.get('password') ?? '');
    try {
      if (forgot) { const { error } = await supabase.auth.resetPasswordForEmail(email,{ redirectTo:`${window.location.origin}/reset-password` }); if (error) throw error; setNotice('If an account exists, a password-reset link has been sent.'); }
      else if (signup) {
        const values = signupSchema.parse({ full_name:form.get('full_name'),email,password,confirmation:form.get('confirmation') });
        const { data,error } = await supabase.auth.signUp({ email,password,options:{ data:{ full_name:values.full_name }, emailRedirectTo:`${window.location.origin}/auth` } });
        if (error) throw error;
        if (data.user?.identities?.length === 0) { setNotice('An account may already exist. Please sign in or reset your password.'); }
        else if (data.session) await navigate({ to:'/app' }); else setNotice('Check your email to confirm your account before signing in.');
      } else { const { data,error } = await supabase.auth.signInWithPassword({ email,password }); if (error) throw error; if (!data.session) throw new Error('Sign-in did not create a session.'); await navigate({ to:'/app' }); }
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to authenticate.'); } finally { setBusy(false); }
  }
  async function google() { setBusy(true); setError(''); const { error } = await supabase.auth.signInWithOAuth({ provider:'google',options:{ redirectTo:`${window.location.origin}/auth` } }); if (error) { setError(`${error.message}. Google must be enabled in Supabase Authentication → Providers.`); setBusy(false); } }
  return <div className="grid min-h-screen lg:grid-cols-2"><div className="relative hidden border-r border-border bg-sidebar p-12 lg:flex lg:flex-col lg:justify-between"><Logo /><div><h2 className="text-4xl font-bold leading-tight">Your prescriptions,<br/><span className="text-primary">finally understood.</span></h2><p className="mt-4 max-w-md text-muted-foreground">Your Personal Health Companion.</p></div><p className="text-xs text-muted-foreground">Information only. Not a substitute for medical advice.</p></div><div className="flex items-center justify-center p-6"><div className="w-full max-w-sm"><div className="mb-8 lg:hidden"><Logo /></div><h1 className="text-2xl font-bold">{forgot ? 'Reset your password' : signup ? 'Create your account' : 'Welcome back'}</h1><p className="mt-2 text-sm text-muted-foreground">{signup ? 'Already have an account? ' : 'New to MediMate? '}<Link to="/auth" search={signup ? {} : { mode:'signup' }} className="text-primary">{signup ? 'Log in' : 'Sign up'}</Link></p><form onSubmit={submit} className="mt-8 space-y-4">{signup && <div className="space-y-2"><Label htmlFor="full_name">Full name</Label><Input id="full_name" name="full_name" required maxLength={200} autoComplete="name" /></div>}<div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>{!forgot && <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" required minLength={8} autoComplete={signup ? 'new-password' : 'current-password'} /></div>}{signup && <div className="space-y-2"><Label htmlFor="confirmation">Confirm password</Label><Input id="confirmation" name="confirmation" type="password" required minLength={8} autoComplete="new-password" /></div>}{error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}{notice && <p role="status" className="text-sm text-primary">{notice}</p>}<Button type="submit" className="w-full" disabled={busy}>{busy ? 'Please wait…' : forgot ? 'Send reset link' : signup ? 'Create account' : 'Log in'}<ArrowRight /></Button></form><div className="mt-4 space-y-3">{!signup && <Link to="/auth" search={forgot ? {} : { mode:'forgot' }} className="block text-sm text-primary">{forgot ? 'Back to login' : 'Forgot password?'}</Link>}<Button variant="outline" className="w-full" disabled={busy} onClick={() => void google()}>Continue with Google</Button><Button variant="outline" className="w-full" asChild><Link to="/demo/$section" params={{ section:'dashboard' }}>Continue as Guest (Demo Mode)</Link></Button></div></div></div></div>;
}
