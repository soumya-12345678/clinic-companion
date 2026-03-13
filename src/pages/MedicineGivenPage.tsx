import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Medicine, Patient, MedicineGiven } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ClipboardList, Check, ChevronsUpDown, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export default function MedicineGivenPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: patients = [] } = useQuery({ queryKey: ["patients"], queryFn: api.getPatients });
  const { data: medicinesList = [] } = useQuery({ queryKey: ["medicines"], queryFn: api.getMedicines });
  const { data: records = [], isLoading } = useQuery({ queryKey: ["medicinesGiven"], queryFn: api.getMedicinesGiven });

  // Grouped Form State
  const [patientId, setPatientId] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  
  // Dynamic list of medicines & quantities
  const [selectedMeds, setSelectedMeds] = useState([{ medicineId: "", quantity: "" }]);

  // UI Popover states
  const [openPatient, setOpenPatient] = useState(false);
  const [openMedIndex, setOpenMedIndex] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Dynamic Row Handlers
  const handleAddRow = () => setSelectedMeds([...selectedMeds, { medicineId: "", quantity: "" }]);
  
  const handleRemoveRow = (index: number) => {
    const newMeds = [...selectedMeds];
    newMeds.splice(index, 1);
    setSelectedMeds(newMeds);
  };

  const handleMedChange = (index: number, field: "medicineId" | "quantity", value: string) => {
    const newMeds = [...selectedMeds];
    newMeds[index][field] = value;
    setSelectedMeds(newMeds);
  };

  const handleSave = async () => {
    if (!patientId || !date) {
      toast({ title: "Validation Error", description: "Please select a patient and a date.", variant: "destructive" });
      return;
    }

    if (selectedMeds.some(m => !m.medicineId || !m.quantity)) {
      toast({ title: "Validation Error", description: "Please ensure all rows have a selected medicine and quantity.", variant: "destructive" });
      return;
    }

    const patient = patients.find((p: Patient) => p.id === patientId);

    // Pre-check all stock levels before saving anything to avoid partial saves
    for (const item of selectedMeds) {
      const med = medicinesList.find((m: Medicine) => m.id === item.medicineId);
      const qty = Number(item.quantity);
      if (!med || med.remainingStock < qty) {
        toast({ title: "Insufficient Stock", description: `Not enough stock for ${med?.brandName}. Only ${med?.remainingStock || 0} remaining.`, variant: "destructive" });
        return;
      }
    }

    setIsSaving(true);

    try {
      // Loop through each selected medicine and save them to the backend
      for (const item of selectedMeds) {
        const med = medicinesList.find((m: Medicine) => m.id === item.medicineId);
        const qty = Number(item.quantity);

        const newRecord: Partial<MedicineGiven> = {
          patientId: patientId,
          patientName: patient?.name || "",
          medicineId: item.medicineId,
          brandName: med!.brandName,
          quantityGiven: qty,
          date: date,
          notes: notes,
        };

        await api.createMedicineGiven(newRecord as MedicineGiven);
        await api.updateMedicine(med!.id, { remainingStock: med!.remainingStock - qty });
      }

      // Refresh Data & Clear Form
      queryClient.invalidateQueries({ queryKey: ["medicinesGiven"] });
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      toast({ title: "Records Saved", description: `Successfully recorded for ${patient?.name}.` });
      
      setPatientId("");
      setDate("");
      setNotes("");
      setSelectedMeds([{ medicineId: "", quantity: "" }]);
      
    } catch (error) {
      toast({ title: "Error", description: "Failed to save records.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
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
        <CardContent className="space-y-6">
          
          {/* Top Row: Patient and Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5 flex flex-col justify-end">
              <Label>Select Patient *</Label>
              <Popover open={openPatient} onOpenChange={setOpenPatient}>
                <PopoverTrigger asChild>
                  <Button variant="outline" role="combobox" aria-expanded={openPatient} className="w-full justify-between font-normal bg-background">
                    {patientId
                      ? patients.find((p: Patient) => p.id === patientId)?.name
                      : "Type to search patient..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search name, phone, or ID..." />
                    <CommandList>
                      <CommandEmpty>No patient found.</CommandEmpty>
                      <CommandGroup>
                        {patients.map((p: Patient) => (
                          <CommandItem
                            key={p.id}
                            value={`${p.name} ${p.id} ${p.phone}`.toLowerCase()}
                            onSelect={() => {
                              setPatientId(p.id);
                              setOpenPatient(false);
                            }}
                          >
                            <Check className={cn("mr-2 h-4 w-4", patientId === p.id ? "opacity-100" : "opacity-0")} />
                            {p.name} ({p.id}) - {p.phone}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            
            <div className="space-y-1.5 flex flex-col justify-end">
              <Label>Date *</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          {/* Middle Section: Dynamic Medicines List */}
          <div className="space-y-3 p-4 border rounded-lg bg-secondary/20">
            <Label className="text-base font-semibold">Medicines Dispensed *</Label>
            
            {selectedMeds.map((item, index) => (
              <div key={index} className="flex flex-col sm:flex-row gap-3 items-end">
                {/* Searchable Medicine Combobox */}
                <div className="flex-1 space-y-1.5 w-full">
                  <Label className="text-xs text-muted-foreground">Medicine</Label>
                  <Popover open={openMedIndex === index} onOpenChange={(open) => setOpenMedIndex(open ? index : null)}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" role="combobox" aria-expanded={openMedIndex === index} className="w-full justify-between font-normal bg-background text-left truncate">
                        {item.medicineId
                          ? (() => {
                              const m = medicinesList.find((m: Medicine) => m.id === item.medicineId);
                              return m ? `${m.brandName} (${m.formulation})` : "Type to search medicine...";
                            })()
                          : "Type to search medicine..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                      <Command>
                        <CommandInput placeholder="Search brand, formulation, batch..." />
                        <CommandList>
                          <CommandEmpty>No medicine found.</CommandEmpty>
                          <CommandGroup>
                            {medicinesList.map((m: Medicine) => (
                              <CommandItem
                                key={m.id}
                                value={`${m.brandName} ${m.formulation} ${m.batchNumber}`.toLowerCase()}
                                onSelect={() => {
                                  handleMedChange(index, "medicineId", m.id);
                                  setOpenMedIndex(null);
                                }}
                              >
                                <Check className={cn("mr-2 h-4 w-4", item.medicineId === m.id ? "opacity-100" : "opacity-0")} />
                                {m.brandName} ({m.formulation}) - {m.remainingStock} left
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Quantity Input */}
                <div className="w-full sm:w-32 space-y-1.5 shrink-0">
                  <Label className="text-xs text-muted-foreground">Quantity</Label>
                  <Input type="number" placeholder="Qty" value={item.quantity} onChange={(e) => handleMedChange(index, "quantity", e.target.value)} />
                </div>

                {/* Remove Button (Only shows if there is more than 1 row) */}
                {selectedMeds.length > 1 && (
                  <Button variant="ghost" size="icon" onClick={() => handleRemoveRow(index)} className="mb-0.5 shrink-0 text-danger hover:bg-danger/10 hover:text-danger">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}

            <Button variant="outline" size="sm" onClick={handleAddRow} className="mt-2 gap-1.5 border-dashed border-primary/50 text-primary hover:text-primary">
              <Plus className="h-4 w-4" /> Add another medicine
            </Button>
          </div>

          {/* Bottom Row: Notes & Submit */}
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea placeholder="Optional notes for this visit..." value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <Button onClick={handleSave} disabled={isSaving} className="w-full sm:w-auto">
            {isSaving ? "Saving..." : "Save Record"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Recent Records</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Medicine Brand</TableHead>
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
                    <TableCell>{r.brandName}</TableCell>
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