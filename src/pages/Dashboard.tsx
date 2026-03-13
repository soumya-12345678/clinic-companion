import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Users, Pill, AlertTriangle, TrendingUp } from "lucide-react";
import { Patient, Medicine, MedicineGiven, getStockStatus } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function Dashboard() {
  const { data: patients = [], isLoading: isLoadingPatients } = useQuery({ queryKey: ["patients"], queryFn: api.getPatients });
  const { data: medicines = [], isLoading: isLoadingMedicines } = useQuery({ queryKey: ["medicines"], queryFn: api.getMedicines });
  const { data: medicinesGiven = [], isLoading: isLoadingGiven } = useQuery({ queryKey: ["medicinesGiven"], queryFn: api.getMedicinesGiven });

  const isLoading = isLoadingPatients || isLoadingMedicines || isLoadingGiven;

  const lowStockMeds = medicines.filter((m: Medicine) => getStockStatus(m.remainingStock, m.totalQuantity) === "red");
  const recentPatients = [...patients].sort((a: Patient, b: Patient) => (b.dateOfVisit || "").localeCompare(a.dateOfVisit || "")).slice(0, 5);
  const recentGiven = [...medicinesGiven].sort((a: MedicineGiven, b: MedicineGiven) => (b.date || "").localeCompare(a.date || "")).slice(0, 5);

  const todayStr = new Date().toISOString().split("T")[0];
  const givenToday = medicinesGiven.filter((mg: MedicineGiven) => mg.date === todayStr).length;

  // --- DYNAMIC CHART DATA GENERATOR ---
  // Generate the last 6 months dynamically
  const generateMonthlyData = () => {
    const data = Array.from({ length: 6 }).map((_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (5 - i));
      return {
        month: d.toLocaleString('default', { month: 'short' }),
        year: d.getFullYear(),
        monthNum: d.getMonth(),
        medicinesSold: 0,
        patientsVisited: 0
      };
    });

    // Populate Patients
    patients.forEach((p: Patient) => {
      if (!p.dateOfVisit) return;
      const date = new Date(p.dateOfVisit);
      const monthData = data.find(m => m.monthNum === date.getMonth() && m.year === date.getFullYear());
      if (monthData) monthData.patientsVisited += 1;
    });

    // Populate Medicines Sold
    medicinesGiven.forEach((mg: MedicineGiven) => {
      if (!mg.date) return;
      const date = new Date(mg.date);
      const monthData = data.find(m => m.monthNum === date.getMonth() && m.year === date.getFullYear());
      if (monthData) monthData.medicinesSold += (Number(mg.quantityGiven) || 0);
    });

    return data;
  };

  const monthlyData = generateMonthlyData();

  const stats = [
    { label: "Total Patients", value: patients.length, icon: Users, color: "text-primary" },
    { label: "Total Medicines", value: medicines.length, icon: Pill, color: "text-accent" },
    { label: "Low Stock Alerts", value: lowStockMeds.length, icon: AlertTriangle, color: "text-danger" },
    { label: "Given Today", value: givenToday, icon: TrendingUp, color: "text-warning" },
  ];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <p className="text-muted-foreground text-lg">Loading Dashboard Data...</p>
      </div>
    );
  }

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
                {recentPatients.length === 0 && (
                  <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">No recent patients</TableCell></TableRow>
                )}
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
                {recentGiven.length === 0 && (
                  <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">No records</TableCell></TableRow>
                )}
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
              {lowStockMeds.map((m: Medicine) => (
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