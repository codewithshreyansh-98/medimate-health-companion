import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PageHeader, Panel, SafetyNote } from "@/components/medimate/ui";
import { demoUser } from "@/lib/demo-data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/settings")({
  head: () => pageHead("Settings", "Manage your profile, notifications and privacy."),
  component: Settings,
});

function Settings() {
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Profile, notifications and privacy." />
      <Panel>
        <h2 className="mb-4 font-semibold">Profile</h2>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); toast.success("Profile updated (demo)"); }}>
          <div className="space-y-2"><Label htmlFor="n">Name</Label><Input id="n" defaultValue={demoUser.name} /></div>
          <div className="space-y-2"><Label htmlFor="e">Email</Label><Input id="e" defaultValue={demoUser.email} /></div>
          <div className="sm:col-span-2"><Button type="submit">Save changes</Button></div>
        </form>
      </Panel>
      <Panel>
        <h2 className="mb-2 font-semibold">Notifications</h2>
        {[["Dose reminders", "Alert me when a dose is due", true], ["Expiry alerts", "30 days before a medicine expires", true], ["Low stock", "When fewer than 7 doses remain", true], ["Weekly summary", "Adherence report every Sunday", false]].map(([t, d, on]) => (
          <div key={t as string} className="flex items-center justify-between gap-4 border-t border-border py-4 first:border-0">
            <div><p className="text-sm font-medium">{t as string}</p><p className="text-xs text-muted-foreground">{d as string}</p></div>
            <Switch defaultChecked={on as boolean} onCheckedChange={(v) => toast(`${t as string} ${v ? "on" : "off"}`)} />
          </div>
        ))}
      </Panel>
      <Panel>
        <h2 className="mb-4 font-semibold">Privacy & data</h2>
        <SafetyNote>In demo mode nothing is stored on a server — changes reset when you reload. Once accounts are connected, your records will be visible only to you.</SafetyNote>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => toast("Export will be available once accounts are connected.")}>Export my data</Button>
          <Button variant="destructive" onClick={() => toast("Nothing to delete in demo mode.")}>Delete account</Button>
        </div>
      </Panel>
    </div>
  );
}
