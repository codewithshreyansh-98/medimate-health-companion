import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/medimate/demo/index';
import { Medicines } from '@/components/medimate/demo/medicines';
import { Reminders } from '@/components/medimate/demo/reminders';
import { Records } from '@/components/medimate/demo/records';
import { Settings } from '@/components/medimate/demo/settings';
import { Scanner } from '@/components/medimate/demo/scanner';
import { Assistant } from '@/components/medimate/demo/assistant';
import { PrescriptionReader } from '@/components/medimate/demo/prescriptions';
import { pageHead } from '@/lib/seo';
const pages = { dashboard: Dashboard, medicines: Medicines, reminders: Reminders, records: Records, settings: Settings, scanner: Scanner, assistant: Assistant, prescriptions: PrescriptionReader };
export const Route = createFileRoute('/demo/$section')({ head: ({ params }) => pageHead(`Demo ${params.section}`, 'Synthetic data only. No private account records.'), component: DemoPage });
function DemoPage() { const { section } = Route.useParams(); const Page = pages[section as keyof typeof pages]; return Page ? <Page /> : <p>Demo page not found.</p>; }
