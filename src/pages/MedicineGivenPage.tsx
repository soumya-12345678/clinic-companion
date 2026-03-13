import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Medicine, Patient, MedicineGiven } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ClipboardList } from "lucide-react";

export default function MedicineGivenPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: patients = [] } = useQuery({ queryKey: ["patients"], queryFn: api.getPatients });
  const { data: medicinesList = [] } = useQuery({ queryKey: ["medicines"], queryFn: api.getMedicines });
  const { data: records = [], isLoading } = useQuery({ queryKey: ["medicinesGiven"], queryFn: api.getMedicinesGiven });

  const [form, setForm] = useState({ patientId: "", medicineId: "", quantity: "", date: "", notes: "" });

  const createRecordMutation = useMutation({
    mutationFn: api.createMedicineGiven,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicinesGiven"] });
    }
  });

  const updateMedicineStockMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Medicine> }) => api.updateMedicine(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
    }
  });

  const handleSave = () => {
    if (!form.patientId || !form.medicineId || !form.quantity || !form.date) {
      toast({ title: "Validation Error", description: "Fill all required fields.", variant: "destructive" });
      return;
    }

    const qty = Number(form.quantity);
    const med = medicinesList.find((m: Medicine) => m.id === form.medicineId);
    
    if (!med || med.remainingStock < qty) {
      toast({ title: "Insufficient Stock", description: `Only ${med?.remainingStock || 0} remaining.`, variant: "destructive" });
      return;
    }

    const patient = patients.find((p: Patient) => p.id === form.patientId);

    const newRecord: Partial<MedicineGiven> = {
      patientId: form.patientId,
      patientName: patient?.name || "",
      medicineId: form.medicineId,
      medicineName: med.name,
      quantityGiven: qty,
      date: form.date,
      notes: form.notes,
    };

    // Update both the given record and the medicine inventory stock
    createRecordMutation.mutate(newRecord as MedicineGiven, {
      onSuccess: () => {
        updateMedicineStockMutation.mutate({ 
          id: med.id, 
          data: { remainingStock: med.remainingStock - qty } 
        });
        toast({ title: "Record Saved", description: `${med.name} given to ${patient?.name}.` });
        setForm({ patientId: "", medicineId: "", quantity: "", date: "", notes: "" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Medicine Given to Patients</h1>
        <p className="page-subheader">Record medicines distributed to patients</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><ClipboardList className="h-4 w-4" /> New Record</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Select Patient *</Label>
              <Select value={form.patientId} onValueChange={(v) => setForm({ ...form, patientId: v })}>
                <SelectTrigger><SelectValue placeholder="Choose patient" /></SelectTrigger>
                <SelectContent>
                  {patients.map((p: Patient) => (<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Select Medicine *</Label>
              <Select value={form.medicineId} onValueChange={(v) => setForm({ ...form, medicineId: v })}>
                <SelectTrigger><SelectValue placeholder="Choose medicine" /></SelectTrigger>
                <SelectContent>
                  {medicinesList.map((m: Medicine) => (
                    <SelectItem key={m.id} value={m.id}>{m.name} ({m.remainingStock} left)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Quantity *</Label>
              <Input type="number" placeholder="Qty" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Date *</Label>
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label>Notes</Label>
              <Textarea placeholder="Optional notes..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <Button 
            className="mt-4" 
            onClick={handleSave} 
            disabled={createRecordMutation.isPending || updateMedicineStockMutation.isPending}
          >
            Save Record
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Records</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Medicine</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading records...</TableCell></TableRow>
              ) : records.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No records found.</TableCell></TableRow>
              ) : (
                records.map((r: MedicineGiven) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.id}</TableCell>
                    <TableCell className="font-medium">{r.patientName}</TableCell>
                    <TableCell>{r.medicineName}</TableCell>
                    <TableCell>{r.quantityGiven}</TableCell>
                    <TableCell>{r.date}</TableCell>
                    <TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">{r.notes || "—"}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}