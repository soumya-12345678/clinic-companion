import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { MedicineGiven } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Pill, Users } from "lucide-react";

export default function SearchPage() {
  const { data: medicinesGiven = [], isLoading } = useQuery({ queryKey: ["medicinesGiven"], queryFn: api.getMedicinesGiven });

  const [medSearch, setMedSearch] = useState("");
  const [patSearch, setPatSearch] = useState("");

  // Safely fallback to an empty string if CSV parsing misses a name field to prevent crashes
  const medResults = medSearch.trim()
    ? medicinesGiven.filter((mg: MedicineGiven) => 
        (mg.medicineName || "").toLowerCase().includes(medSearch.toLowerCase())
      )
    : [];

  const patResults = patSearch.trim()
    ? medicinesGiven.filter((mg: MedicineGiven) => 
        (mg.patientName || "").toLowerCase().includes(patSearch.toLowerCase())
      )
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Search System</h1>
        <p className="page-subheader">Search medicines and patient records</p>
      </div>

      <Tabs defaultValue="medicine">
        <TabsList>
          <TabsTrigger value="medicine" className="gap-1.5"><Pill className="h-3.5 w-3.5" /> By Medicine</TabsTrigger>
          <TabsTrigger value="patient" className="gap-1.5"><Users className="h-3.5 w-3.5" /> By Patient</TabsTrigger>
        </TabsList>

        <TabsContent value="medicine" className="space-y-4 mt-4">
          <Card>
            <CardContent className="pt-6">
              <Label>Search Medicine Name</Label>
              <div className="relative mt-1.5">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input className="pl-9" placeholder="Type medicine name..." value={medSearch} onChange={(e) => setMedSearch(e.target.value)} />
              </div>
            </CardContent>
          </Card>
          
          {isLoading && <p className="text-center text-muted-foreground py-8">Loading records...</p>}
          
          {!isLoading && medResults.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Patients who received "{medSearch}"</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient Name</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {medResults.map((r: MedicineGiven) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.patientName}</TableCell>
                        <TableCell>{r.date}</TableCell>
                        <TableCell>{r.quantityGiven}</TableCell>
                        <TableCell className="text-muted-foreground">{r.notes || "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
          {!isLoading && medSearch.trim() && medResults.length === 0 && (
            <p className="text-center text-muted-foreground py-8">No records found for "{medSearch}"</p>
          )}
        </TabsContent>

        <TabsContent value="patient" className="space-y-4 mt-4">
          <Card>
            <CardContent className="pt-6">
              <Label>Search Patient Name</Label>
              <div className="relative mt-1.5">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input className="pl-9" placeholder="Type patient name..." value={patSearch} onChange={(e) => setPatSearch(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          {!isLoading && patResults.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Medicines given to "{patSearch}"</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medicine</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patResults.map((r: MedicineGiven) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.medicineName}</TableCell>
                        <TableCell>{r.quantityGiven}</TableCell>
                        <TableCell>{r.date}</TableCell>
                        <TableCell className="text-muted-foreground">{r.notes || "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
          {!isLoading && patSearch.trim() && patResults.length === 0 && (
            <p className="text-center text-muted-foreground py-8">No records found for "{patSearch}"</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}