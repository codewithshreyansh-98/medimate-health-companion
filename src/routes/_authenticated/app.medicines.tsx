import { createFileRoute, Link } from '@tanstack/react-router';
import { HealthManager } from '@/components/medimate/HealthManager';
import { Button } from '@/components/ui/button';
import { pageHead } from '@/lib/seo';
export const Route=createFileRoute('/_authenticated/app/medicines')({ head:() => pageHead('My Medicines','Your private medicine collection and medication history.'), component:() => <div className="space-y-5"><Button variant="outline" asChild><Link to="/app/prescriptions">Add from verified prescription</Link></Button><HealthManager table="medications" /></div> });
