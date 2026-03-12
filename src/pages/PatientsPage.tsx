import { useState } from "react";
import { patients as initialPatients, Patient } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Search, Plus, Pencil, Trash2, Eye } from "lucide-react";

export default function PatientsPage() {
  const { toast } = useToast();
  const [patientsList, setPatientsList] = useState<Patient[]>(initialPatients);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<Partial<Patient>>({ gender: "Male" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewPatient, setViewPatient] = useState<Patient | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 5;

  const filtered = patientsList.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.phone.includes(searchTerm)
  );

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const handleSave = () => {
    if (!formData.name || !formData.age || !formData.phone || !formData.dateOfVisit) {
      toast({ title: "Validation Error", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }
    if (editingId) {
      setPatientsList((prev) => prev.map((p) => (p.id === editingId ? { ...p, ...formData } as Patient : p)));
      toast({ title: "Patient Updated", description: `${formData.name} updated successfully.` });
      setEditingId(null);
    } else {
      const newId = `P${String(patientsList.length + 1).padStart(3, "0")}`;
      setPatientsList((prev) => [...prev, { id: newId, ...formData } as Patient]);
      toast({ title: "Patient Added", description: `${formData.name} registered successfully.` });
    }
    clearForm();
  };

  const clearForm = () => {
    setFormData({ gender: "Male" });
    setEditingId(null);
  };

  const handleEdit = (p: Patient) => {
    setFormData(p);
    setEditingId(p.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (id: string) => {
    setPatientsList((prev) => prev.filter((p) => p.id !== id));
    setDeleteConfirm(null);
    toast({ title: "Patient Deleted", description: "Record removed." });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Patient Management</h1>
        <p className="page-subheader">Register and manage patient records</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="h-4 w-4" /> {editingId ? "Edit Patient" : "Register New Patient"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Patient Name *</Label>
              <Input placeholder="Full name" value={formData.name || ""} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Age *</Label>
              <Input type="number" placeholder="Age" value={formData.age || ""} onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label>Gender *</Label>
              <Select value={formData.gender || "Male"} onValueChange={(v) => setFormData({ ...formData, gender: v as Patient["gender"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Phone Number *</Label>
              <Input placeholder="Phone" value={formData.phone || ""} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Address</Label>
              <Input placeholder="Address (optional)" value={formData.address || ""} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Date of Visit *</Label>
              <Input type="date" value={formData.dateOfVisit || ""} onChange={(e) => setFormData({ ...formData, dateOfVisit: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button onClick={handleSave}>{editingId ? "Update Patient" : "Save Patient"}</Button>
            <Button variant="outline" onClick={clearForm}>Clear Form</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Patient Records</CardTitle>
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search by name or phone..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Visit Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs">{p.id}</TableCell>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.age}</TableCell>
                  <TableCell>{p.gender}</TableCell>
                  <TableCell>{p.phone}</TableCell>
                  <TableCell>{p.dateOfVisit}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => setViewPatient(p)}><Eye className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(p)}><Pencil className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => setDeleteConfirm(p.id)}><Trash2 className="h-4 w-4 text-danger" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {paginated.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No patients found.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>Previous</Button>
              <span className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
              <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>Next</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Dialog */}
      <Dialog open={!!viewPatient} onOpenChange={() => setViewPatient(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Patient Details</DialogTitle></DialogHeader>
          {viewPatient && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-muted-foreground">ID:</span> {viewPatient.id}</div>
              <div><span className="text-muted-foreground">Name:</span> {viewPatient.name}</div>
              <div><span className="text-muted-foreground">Age:</span> {viewPatient.age}</div>
              <div><span className="text-muted-foreground">Gender:</span> {viewPatient.gender}</div>
              <div><span className="text-muted-foreground">Phone:</span> {viewPatient.phone}</div>
              <div><span className="text-muted-foreground">Visit:</span> {viewPatient.dateOfVisit}</div>
              <div className="col-span-2"><span className="text-muted-foreground">Address:</span> {viewPatient.address || "N/A"}</div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Confirm Delete</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Are you sure you want to delete this patient record? This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
