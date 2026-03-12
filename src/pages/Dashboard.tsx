import { Users, Pill, AlertTriangle, TrendingUp } from "lucide-react";
import { patients, medicines, medicinesGiven, getStockStatus } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const lowStockMeds = medicines.filter((m) => getStockStatus(m.remainingStock, m.totalQuantity) === "red");
const recentPatients = [...patients].sort((a, b) => b.dateOfVisit.localeCompare(a.dateOfVisit)).slice(0, 5);
const recentGiven = [...medicinesGiven].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

const typeData = [
  { name: "Tablet", value: medicines.filter((m) => m.type === "Tablet").length },
  { name: "Syrup", value: medicines.filter((m) => m.type === "Syrup").length },
  { name: "Injection", value: medicines.filter((m) => m.type === "Injection").length },
  { name: "Other", value: medicines.filter((m) => m.type === "Other").length },
];

const stockData = medicines.slice(0, 6).map((m) => ({ name: m.name.split(" ")[0], stock: m.remainingStock, total: m.totalQuantity }));

const PIE_COLORS = ["hsl(205,75%,48%)", "hsl(155,50%,45%)", "hsl(40,90%,50%)", "hsl(280,60%,55%)"];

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
        <p className="page-subheader">Welcome back, Doctor. Here's your clinic overview.</p>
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
          <CardHeader><CardTitle className="text-base">Medicine Stock Overview</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stockData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210,20%,90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="stock" fill="hsl(205,75%,48%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total" fill="hsl(210,20%,90%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Medicine Types</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={typeData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                  {typeData.map((_, i) => (<Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />))}
                </Pie>
                <Tooltip />
              </PieChart>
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
