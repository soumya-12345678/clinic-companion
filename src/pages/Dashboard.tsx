import { Users, Pill, AlertTriangle, TrendingUp } from "lucide-react";
import { patients, medicines, medicinesGiven, getStockStatus } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const lowStockMeds = medicines.filter((m) => getStockStatus(m.remainingStock, m.totalQuantity) === "red");
const recentPatients = [...patients].sort((a, b) => b.dateOfVisit.localeCompare(a.dateOfVisit)).slice(0, 5);
const recentGiven = [...medicinesGiven].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

const monthlyData = [
  { month: "Oct", medicinesSold: 85, patientsVisited: 32 },
  { month: "Nov", medicinesSold: 120, patientsVisited: 45 },
  { month: "Dec", medicinesSold: 95, patientsVisited: 38 },
  { month: "Jan", medicinesSold: 140, patientsVisited: 52 },
  { month: "Feb", medicinesSold: 110, patientsVisited: 41 },
  { month: "Mar", medicinesSold: medicinesGiven.reduce((sum, mg) => sum + mg.quantityGiven, 0), patientsVisited: patients.length },
];

const stats = [
  { label: "Total Patients", value: patients.length, icon: Users, color: "text-primary" },
  { label: "Total Medicines", value: medicines.length, icon: Pill, color: "text-accent" },
  { label: "Low Stock Alerts", value: lowStockMeds.length, icon: AlertTriangle, color: "text-danger" },
  { label: "Given Today", value: medicinesGiven.filter((mg) => mg.date === "2026-03-12").length, icon: TrendingUp, color: "text-warning" },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Dashboard</h1>
        <p className="page-subheader">Welcome back, Dr. Pranesh. Here's your clinic overview.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="stat-card flex items-center gap-4">
            <div className={`p-3 rounded-lg bg-secondary ${s.color}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Monthly Medicines Sold</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="medicinesSold" name="Medicines Sold" fill="hsl(205,75%,48%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Monthly Patients Visited</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="patientsVisited" name="Patients Visited" fill="hsl(155,50%,45%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Patients</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Visit Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentPatients.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{p.age}</TableCell>
                    <TableCell>{p.dateOfVisit}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Recent Medicines Given</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Medicine</TableHead>
                  <TableHead>Qty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentGiven.map((mg) => (
                  <TableRow key={mg.id}>
                    <TableCell className="font-medium">{mg.patientName}</TableCell>
                    <TableCell>{mg.medicineName}</TableCell>
                    <TableCell>{mg.quantityGiven}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {lowStockMeds.length > 0 && (
        <Card className="border-danger/30">
          <CardHeader><CardTitle className="text-base text-danger flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Low Stock Alerts</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {lowStockMeds.map((m) => (
                <span key={m.id} className="stock-red px-3 py-1.5 rounded-full text-xs font-medium">
                  {m.name} — {m.remainingStock} left
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
