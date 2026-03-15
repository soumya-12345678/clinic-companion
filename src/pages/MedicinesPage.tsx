import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Medicine, getStockStatus } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function MedicinesPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: list = [], isLoading } = useQuery({ queryKey: ["medicines"], queryFn: api.getMedicines });

  const [formData, setFormData] = useState<Partial<Medicine>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 6;

  const totalPages = Math.ceil(list.length / perPage);
  const paginated = list.slice((page - 1) * perPage, page * perPage);

  const createMutation = useMutation({
    mutationFn: api.createMedicine,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      toast({ title: "Medicine Added" });
      clearForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Medicine> }) => api.updateMedicine(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      toast({ title: "Medicine Updated" });
      clearForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteMedicine,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      toast({ title: "Medicine Deleted" });
      setDeleteConfirm(null);
    },
  });

  const handleSave = () => {
    if (!formData.formulation || !formData.brandName || !formData.contentName || !formData.batchNumber || !formData.totalQuantity || formData.pricePerUnit === undefined || !formData.purchaseDate || !formData.expiryDate) {
      toast({ title: "Validation Error", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }
    
    const dataToSave = {
      ...formData,
      remainingStock: formData.remainingStock !== undefined ? formData.remainingStock : Number(formData.totalQuantity)
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: dataToSave });
    } else {
      createMutation.mutate(dataToSave as Medicine);
    }
  };

  const clearForm = () => {
    setFormData({});
    setEditingId(null);
  };

  const handleEdit = (m: Medicine) => {
    setFormData(m);
    setEditingId(m.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label>Formulation *</Label>
              <Input placeholder="e.g. Tablet, Syrup..." value={formData.formulation || ""} onChange={(e) => setFormData({ ...formData, formulation: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Brand Name *</Label>
              <Input placeholder="Brand Name" value={formData.brandName || ""} onChange={(e) => setFormData({ ...formData, brandName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Content Name *</Label>
              <Input placeholder="Content/Generic Name" value={formData.contentName || ""} onChange={(e) => setFormData({ ...formData, contentName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Batch Number *</Label>
              <Input placeholder="Batch No." value={formData.batchNumber || ""} onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Quantity *</Label>
              <Input type="number" placeholder="Total Qty" value={formData.totalQuantity || ""} onChange={(e) => setFormData({ ...formData, totalQuantity: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label>Price Per Unit (₹) *</Label>
              <Input type="number" step="0.01" placeholder="Price" value={formData.pricePerUnit || ""} onChange={(e) => setFormData({ ...formData, pricePerUnit: Number(e.target.value) })} />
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
            <Button onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending}>
              {editingId ? "Update Medicine" : "Add Medicine"}
            </Button>
            <Button variant="outline" onClick={clearForm}>Clear</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Medicine Inventory</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Brand Name</TableHead>
                <TableHead>Formulation</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Total Qty</TableHead>
                <TableHead>Remaining</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Loading inventory...</TableCell></TableRow>
              ) : paginated.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No medicines found.</TableCell></TableRow>
              ) : (
                paginated.map((m: Medicine) => {
                  const status = getStockStatus(m.remainingStock, m.totalQuantity);
                  return (
                    <TableRow key={m.id} className={status === "red" ? "bg-[hsl(var(--danger)/.05)]" : ""}>
                      <TableCell className="font-medium">{m.brandName}</TableCell>
                      <TableCell>{m.formulation}</TableCell>
                      <TableCell>{m.batchNumber}</TableCell>
                      <TableCell>₹{m.pricePerUnit}</TableCell>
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
                })
              )}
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
            <Button variant="destructive" onClick={() => deleteConfirm && deleteMutation.mutate(deleteConfirm)} disabled={deleteMutation.isPending}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}