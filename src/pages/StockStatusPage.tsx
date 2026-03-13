import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Medicine, getStockStatus, getStockLabel } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { BarChart3 } from "lucide-react";

export default function StockStatusPage() {
  const { data: medicines = [], isLoading } = useQuery({ queryKey: ["medicines"], queryFn: api.getMedicines });

  const sorted = [...medicines].sort((a: Medicine, b: Medicine) => {
    const order = { red: 0, yellow: 1, green: 2 };
    return order[getStockStatus(a.remainingStock, a.totalQuantity)] - order[getStockStatus(b.remainingStock, b.totalQuantity)];
  });

  const counts = { green: 0, yellow: 0, red: 0 };
  medicines.forEach((m: Medicine) => { counts[getStockStatus(m.remainingStock, m.totalQuantity)]++; });

  if (isLoading) {
    return <p className="text-muted-foreground pt-8">Loading stock data...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Medicine Stock Status</h1>
        <p className="page-subheader">Overview of all medicine stock levels</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-success" />
          <div>
            <p className="text-xl font-bold">{counts.green}</p>
            <p className="text-sm text-muted-foreground">Sufficient Stock</p>
          </div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-warning" />
          <div>
            <p className="text-xl font-bold">{counts.yellow}</p>
            <p className="text-sm text-muted-foreground">Medium Stock</p>
          </div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-danger" />
          <div>
            <p className="text-xl font-bold">{counts.red}</p>
            <p className="text-sm text-muted-foreground">Low Stock</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><BarChart3 className="h-4 w-4" /> All Medicines</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Medicine Brand</TableHead>
                <TableHead>Formulation</TableHead>
                <TableHead>Remaining / Total</TableHead>
                <TableHead>Stock Level</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-6 text-muted-foreground">No medicines tracked yet.</TableCell></TableRow>
              ) : (
                sorted.map((m: Medicine) => {
                  const status = getStockStatus(m.remainingStock, m.totalQuantity);
                  const pct = m.totalQuantity > 0 ? Math.round((m.remainingStock / m.totalQuantity) * 100) : 0;
                  return (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium">{m.brandName}</TableCell>
                      <TableCell>{m.formulation}</TableCell>
                      <TableCell>{m.remainingStock} / {m.totalQuantity}</TableCell>
                      <TableCell className="w-40">
                        <Progress
                          value={pct}
                          className={`h-2 ${status === "red" ? "[&>div]:bg-danger" : status === "yellow" ? "[&>div]:bg-warning" : "[&>div]:bg-success"}`}
                        />
                      </TableCell>
                      <TableCell>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status === "red" ? "stock-red" : status === "yellow" ? "stock-yellow" : "stock-green"}`}>
                          {getStockLabel(status)}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}