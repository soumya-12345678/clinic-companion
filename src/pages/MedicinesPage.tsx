import { useState } from "react";
import { medicines as initialMedicines, Medicine, getStockStatus } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function MedicinesPage() {
  const { toast } = useToast();
  const [list, setList] = useState<Medicine[]>(initialMedicines);
  const [formData, setFormData] = useState<Partial<Medicine>>({ type: "Tablet" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 6;

  const totalPages = Math.ceil(list.length / perPage);
  const paginated = list.slice((page - 1) * perPage, page * perPage);

  const handleSave = () => {
    if (!formData.name || !formData.totalQuantity || !formData.purchaseDate || !formData.expiryDate) {
      toast({ title: "Validation Error", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }
    if (editingId) {
      setList((prev) => prev.map((m) => (m.id === editingId ? { ...m, ...formData } as Medicine : m)));
      toast({ title: "Medicine Updated" });
      setEditingId(null);
    } else {
      const newId = `M${String(list.length + 1).padStart(3, "0")}`;
      const newMed: Medicine = {
        id: newId,
        name: formData.name!,
        type: formData.type as Medicine["type"],
        totalQuantity: Number(formData.totalQuantity),
        remainingStock: Number(formData.totalQuantity),
        purchaseDate: formData.purchaseDate!,
        expiryDate: formData.expiryDate!,
      };
      setList((prev) => [...prev, newMed]);
      toast({ title: "Medicine Added", description: `${formData.name} added to inventory.` });
    }
    setFormData({ type: "Tablet" });
    setEditingId(null);
  };

  const handleEdit = (m: Medicine) => {
    setFormData(m);
    setEditingId(m.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (id: string) => {
    setList((prev) => prev.filter((m) => m.id !== id));
    setDeleteConfirm(null);
    toast({ title: "Medicine Deleted" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Medicine Inventory</h1>
        <p className="page-subheader">Manage your clinic's medicine stock</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="h-4 w-4" /> {editingId ? "Edit Medicine" : "Add Medicine"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Medicine Name *</Label>
              <Input placeholder="Name" value={formData.name || ""} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Type *</Label>
              <Select value={formData.type || "Tablet"} onValueChange={(v) => setFormData({ ...formData, type: v as Medicine["type"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Tablet">Tablet</SelectItem>
                  <SelectItem value="Syrup">Syrup</SelectItem>
                  <SelectItem value="Injection">Injection</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Quantity *</Label>
              <Input type="number" placeholder="Qty" value={formData.totalQuantity || ""} onChange={(e) => setFormData({ ...formData, totalQuantity: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label>Purchase Date *</Label>
              <Input type="date" value={formData.purchaseDate || ""} onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Expiry Date *</Label>
              <Input type="date" value={formData.expiryDate || ""} onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button onClick={handleSave}>{editingId ? "Update Medicine" : "Add Medicine"}</Button>
            <Button variant="outline" onClick={() => { setFormData({ type: "Tablet" }); setEditingId(null); }}>Clear</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Medicine Inventory</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Total Qty</TableHead>
                <TableHead>Remaining</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((m) => {
                const status = getStockStatus(m.remainingStock, m.totalQuantity);
                return (
                  <TableRow key={m.id} className={status === "red" ? "bg-[hsl(var(--danger)/.05)]" : ""}>
                    <TableCell className="font-mono text-xs">{m.id}</TableCell>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell>{m.type}</TableCell>
                    <TableCell>{m.totalQuantity}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status === "red" ? "stock-red" : status === "yellow" ? "stock-yellow" : "stock-green"}`}>
                        {m.remainingStock}
                      </span>
                    </TableCell>
                    <TableCell>{m.expiryDate}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" onClick={() => handleEdit(m)}><Pencil className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => setDeleteConfirm(m.id)}><Trash2 className="h-4 w-4 text-danger" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
              <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Confirm Delete</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Delete this medicine from inventory?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
