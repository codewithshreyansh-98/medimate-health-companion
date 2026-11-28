// Synthetic demonstration data. Not real patient information.
export type Medicine = {
  id: string;
  name: string;
  strength: string;
  form: string;
  frequency: string;
  purpose: string;
  stock: number;
  expiry: string; // ISO date
  prescribedBy: string;
};

export const demoUser = { name: "Aarav Mehta", firstName: "Aarav", email: "aarav.demo@medimate.app" };

export const demoMedicines: Medicine[] = [
  { id: "m1", name: "Metformin", strength: "500 mg", form: "Tablet", frequency: "Twice daily after meals", purpose: "Blood sugar management", stock: 42, expiry: "2027-03-14", prescribedBy: "Dr. Priya Nair" },
  { id: "m2", name: "Atorvastatin", strength: "10 mg", form: "Tablet", frequency: "Once daily at night", purpose: "Cholesterol management", stock: 18, expiry: "2026-12-20", prescribedBy: "Dr. Priya Nair" },
  { id: "m3", name: "Vitamin D3", strength: "60,000 IU", form: "Capsule", frequency: "Once weekly", purpose: "Vitamin supplement", stock: 4, expiry: "2026-12-08", prescribedBy: "Dr. Rohan Shah" },
  { id: "m4", name: "Cetirizine", strength: "10 mg", form: "Tablet", frequency: "As needed, max once daily", purpose: "Allergy relief", stock: 9, expiry: "2026-11-30", prescribedBy: "Self (OTC)" },
  { id: "m5", name: "Amoxicillin", strength: "500 mg", form: "Capsule", frequency: "Three times daily for 5 days", purpose: "Antibiotic course", stock: 6, expiry: "2027-06-01", prescribedBy: "Dr. Rohan Shah" },
];

export type DoseStatus = "pending" | "taken" | "skipped" | "snoozed";
export type Reminder = { id: string; medicineId: string; time: string; dose: string; repeat: string; status: DoseStatus };

export const demoReminders: Reminder[] = [
  { id: "r1", medicineId: "m1", time: "08:30", dose: "1 tablet", repeat: "Daily", status: "taken" },
  { id: "r2", medicineId: "m5", time: "09:00", dose: "1 capsule", repeat: "Daily · 5 days", status: "taken" },
  { id: "r3", medicineId: "m5", time: "14:00", dose: "1 capsule", repeat: "Daily · 5 days", status: "pending" },
  { id: "r4", medicineId: "m1", time: "20:30", dose: "1 tablet", repeat: "Daily", status: "pending" },
  { id: "r5", medicineId: "m5", time: "21:00", dose: "1 capsule", repeat: "Daily · 5 days", status: "pending" },
  { id: "r6", medicineId: "m2", time: "22:00", dose: "1 tablet", repeat: "Daily", status: "pending" },
];

export const demoActivity = [
  { id: "a1", type: "dose", title: "Took Metformin 500 mg", time: "Today, 08:32" },
  { id: "a2", type: "prescription", title: "Prescription from Dr. Rohan Shah verified", time: "Yesterday, 18:10" },
  { id: "a3", type: "metric", title: "Logged blood pressure 122/80", time: "Yesterday, 07:45" },
  { id: "a4", type: "document", title: "Uploaded lipid profile report", time: "Nov 24, 11:20" },
  { id: "a5", type: "scan", title: "Scanned Cetirizine packaging", time: "Nov 22, 16:05" },
];

export const demoMetrics = [
  { id: "bp", label: "Blood pressure", value: "122/80", unit: "mmHg", trend: [128, 126, 125, 124, 123, 122, 122] },
  { id: "glucose", label: "Fasting glucose", value: "104", unit: "mg/dL", trend: [118, 115, 112, 110, 108, 106, 104] },
  { id: "weight", label: "Weight", value: "74.2", unit: "kg", trend: [76, 75.6, 75.2, 75, 74.8, 74.5, 74.2] },
  { id: "hr", label: "Resting heart rate", value: "68", unit: "bpm", trend: [72, 71, 70, 70, 69, 68, 68] },
];

export const demoPrescriptions = [
  { id: "p1", doctor: "Dr. Rohan Shah", clinic: "CityCare Clinic", date: "Nov 27, 2026", items: 2, status: "Verified" },
  { id: "p2", doctor: "Dr. Priya Nair", clinic: "Sunrise Diabetes Centre", date: "Oct 12, 2026", items: 2, status: "Verified" },
  { id: "p3", doctor: "Dr. Priya Nair", clinic: "Sunrise Diabetes Centre", date: "Jul 03, 2026", items: 3, status: "Archived" },
];

export const demoDocuments = [
  { id: "d1", name: "Lipid profile report.pdf", kind: "Lab report", date: "Nov 24, 2026", size: "412 KB" },
  { id: "d2", name: "HbA1c results.pdf", kind: "Lab report", date: "Oct 10, 2026", size: "286 KB" },
  { id: "d3", name: "Chest X-ray.jpg", kind: "Imaging", date: "Aug 18, 2026", size: "1.8 MB" },
  { id: "d4", name: "Vaccination card.pdf", kind: "Certificate", date: "Mar 02, 2026", size: "190 KB" },
];

export type CatalogEntry = {
  name: string; generic: string; barcode: string; ingredients: string; uses: string; precautions: string; form: string;
};
// Small demonstration catalogue. Real product data needs a licensed drug database.
export const demoCatalog: CatalogEntry[] = [
  { name: "Cetirizine 10 mg", generic: "Cetirizine hydrochloride", barcode: "8901234567890", ingredients: "Cetirizine hydrochloride 10 mg", uses: "Relief of allergy symptoms such as sneezing, runny nose and itchy eyes.", precautions: "May cause drowsiness. Avoid alcohol. Consult a doctor if pregnant, breastfeeding or with kidney disease.", form: "Tablet" },
  { name: "Paracetamol 500 mg", generic: "Paracetamol (acetaminophen)", barcode: "8901234500011", ingredients: "Paracetamol 500 mg", uses: "Relief of mild to moderate pain and fever.", precautions: "Do not exceed the labelled daily maximum. Avoid combining with other paracetamol products. Caution with liver disease.", form: "Tablet" },
  { name: "Metformin 500 mg", generic: "Metformin hydrochloride", barcode: "8901234500028", ingredients: "Metformin hydrochloride 500 mg", uses: "Management of type 2 diabetes alongside diet and exercise.", precautions: "Take with meals. Tell your doctor about kidney problems or upcoming scans with contrast dye.", form: "Tablet" },
  { name: "Atorvastatin 10 mg", generic: "Atorvastatin calcium", barcode: "8901234500035", ingredients: "Atorvastatin calcium 10 mg", uses: "Lowering cholesterol and reducing cardiovascular risk.", precautions: "Report unexplained muscle pain. Avoid large amounts of grapefruit juice.", form: "Tablet" },
  { name: "Amoxicillin 500 mg", generic: "Amoxicillin trihydrate", barcode: "8901234500042", ingredients: "Amoxicillin trihydrate 500 mg", uses: "Treatment of certain bacterial infections, as prescribed.", precautions: "Complete the prescribed course. Tell your doctor about penicillin allergy.", form: "Capsule" },
];

export function medicineById(id: string) {
  return demoMedicines.find((m) => m.id === id);
}

export function daysUntil(iso: string, from = new Date("2026-11-28")) {
  return Math.round((new Date(iso).getTime() - from.getTime()) / 86400000);
}
