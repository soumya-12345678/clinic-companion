import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { MedicineGiven, Medicine, Patient } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Pill, Users } from "lucide-react";

export default function SearchPage() {
  const { data: medicinesGiven = [], isLoading: loading1 } = useQuery({ queryKey: ["medicinesGiven"], queryFn: api.getMedicinesGiven });
  const { data: medicines = [], isLoading: loading2 } = useQuery({ queryKey: ["medicines"], queryFn: api.getMedicines });
  const { data: patients = [], isLoading: loading3 } = useQuery({ queryKey: ["patients"], queryFn: api.getPatients });

  const isLoading = loading1 || loading2 || loading3;

  const [medSearch, setMedSearch] = useState("");
  const [patSearch, setPatSearch] = useState("");

  const medSearchLower = medSearch.toLowerCase().trim();
  const matchingMedicineIds = new Set(
    medicines.filter((m: Medicine) => 
      (m.formulation || "").toLowerCase().includes(medSearchLower) ||
      (m.brandName || "").toLowerCase().includes(medSearchLower) ||
      (m.contentName || "").toLowerCase().includes(medSearchLower) ||
      (m.batchNumber || "").toLowerCase().includes(medSearchLower)
    ).map((m: Medicine) => m.id)
  );

  const medResults = medSearchLower
    ? medicinesGiven.filter((mg: MedicineGiven) => 
        matchingMedicineIds.has(mg.medicineId) || (mg.brandName || "").toLowerCase().includes(medSearchLower)
      )
    : [];

  const patSearchLower = patSearch.toLowerCase().trim();
  
  // Find matching patients directly
  const matchedPatients = patSearchLower
    ? patients.filter((p: Patient) => 
        (p.name || "").toLowerCase().includes(patSearchLower) ||
        (p.phone || "").toLowerCase().includes(patSearchLower) ||
        (p.id || "").toLowerCase().includes(patSearchLower)
      )
    : [];

  const matchingPatientIds = new Set(matchedPatients.map((p: Patient) => p.id));

  // Find medicines given to those matched patients
  const patResults = patSearchLower
    ? medicinesGiven.filter((mg: MedicineGiven) => 
        matchingPatientIds.has(mg.patientId) || (mg.patientName || "").toLowerCase().includes(patSearchLower)
      )
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Search System</h1>
        <p className="page-subheader">Search medicines and patient records dynamically</p>
      </div>

      <Tabs defaultValue="medicine">
        <TabsList>
          <TabsTrigger value="medicine" className="gap-1.5"><Pill className="h-3.5 w-3.5" /> By Medicine</TabsTrigger>
          <TabsTrigger value="patient" className="gap-1.5"><Users className="h-3.5 w-3.5" /> By Patient</TabsTrigger>
        </TabsList>

        <TabsContent value="medicine" className="space-y-4 mt-4">
          <Card>
            <CardContent className="pt-6">
              <Label>Search by Formulation, Brand, Content Name, or Batch No.</Label>
              <div className="relative mt-1.5">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input className="pl-9" placeholder="Type medicine details..." value={medSearch} onChange={(e) => setMedSearch(e.target.value)} />
              </div>
            </CardContent>
          </Card>
          
          {isLoading && <p className="text-center text-muted-foreground py-8">Loading records...</p>}
          
          {!isLoading && medResults.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Records Matching "{medSearch}"</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient Name</TableHead>
                      <TableHead>Medicine Brand</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Quantity</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {medResults.map((r: MedicineGiven) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.patientName}</TableCell>
                        <TableCell>{r.brandName}</TableCell>
                        <TableCell>{r.date}</TableCell>
                        <TableCell>{r.quantityGiven}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="patient" className="space-y-4 mt-4">
          <Card>
            <CardContent className="pt-6">
              <Label>Search by Patient Name, ID, or Phone Number</Label>
              <div className="relative mt-1.5">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input className="pl-9" placeholder="Type patient info..." value={patSearch} onChange={(e) => setPatSearch(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          {!isLoading && matchedPatients.length > 0 && (
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="pb-3"><CardTitle className="text-base text-primary">Matched Patients</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="h-8">ID</TableHead>
                      <TableHead className="h-8">Name</TableHead>
                      <TableHead className="h-8">Phone</TableHead>
                      <TableHead className="h-8">Age / Gender</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {matchedPatients.map((p: Patient) => (
                      <TableRow key={p.id} className="hover:bg-primary/10">
                        <TableCell className="font-mono text-xs font-semibold">{p.id}</TableCell>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell>{p.phone}</TableCell>
                        <TableCell>{p.age} / {p.gender}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {!isLoading && patResults.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Medicines given to matched patient(s)</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Medicine Brand</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patResults.map((r: MedicineGiven) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.patientName}</TableCell>
                        <TableCell>{r.brandName}</TableCell>
                        <TableCell>{r.quantityGiven}</TableCell>
                        <TableCell>{r.date}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {!isLoading && patSearch.trim() && matchedPatients.length === 0 && patResults.length === 0 && (
            <p className="text-center text-muted-foreground py-8">No patients or records found for "{patSearch}"</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}