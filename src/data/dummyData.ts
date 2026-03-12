export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  phone: string;
  address: string;
  dateOfVisit: string;
}

export interface Medicine {
  id: string;
  name: string;
  type: "Tablet" | "Syrup" | "Injection" | "Other";
  totalQuantity: number;
  remainingStock: number;
  purchaseDate: string;
  expiryDate: string;
}

export interface MedicineGiven {
  id: string;
  patientId: string;
  patientName: string;
  medicineId: string;
  medicineName: string;
  quantityGiven: number;
  date: string;
  notes: string;
}

export const patients: Patient[] = [
  { id: "P001", name: "Ahmed Khan", age: 45, gender: "Male", phone: "03001234567", address: "123 Main St, Lahore", dateOfVisit: "2026-03-10" },
  { id: "P002", name: "Fatima Ali", age: 32, gender: "Female", phone: "03009876543", address: "456 Oak Ave, Karachi", dateOfVisit: "2026-03-11" },
  { id: "P003", name: "Hassan Raza", age: 28, gender: "Male", phone: "03215551234", address: "789 Pine Rd, Islamabad", dateOfVisit: "2026-03-11" },
  { id: "P004", name: "Ayesha Malik", age: 55, gender: "Female", phone: "03331112233", address: "321 Cedar Ln, Faisalabad", dateOfVisit: "2026-03-09" },
  { id: "P005", name: "Usman Tariq", age: 38, gender: "Male", phone: "03451234567", address: "654 Elm St, Multan", dateOfVisit: "2026-03-12" },
  { id: "P006", name: "Sana Hussain", age: 26, gender: "Female", phone: "03111234567", address: "987 Birch Dr, Rawalpindi", dateOfVisit: "2026-03-08" },
  { id: "P007", name: "Bilal Ahmed", age: 60, gender: "Male", phone: "03007654321", address: "147 Maple Ave, Peshawar", dateOfVisit: "2026-03-12" },
  { id: "P008", name: "Zara Noor", age: 22, gender: "Female", phone: "03219876543", address: "", dateOfVisit: "2026-03-07" },
];

export const medicines: Medicine[] = [
  { id: "M001", name: "Paracetamol 500mg", type: "Tablet", totalQuantity: 500, remainingStock: 120, purchaseDate: "2026-01-15", expiryDate: "2027-01-15" },
  { id: "M002", name: "Amoxicillin 250mg", type: "Tablet", totalQuantity: 200, remainingStock: 15, purchaseDate: "2026-02-01", expiryDate: "2027-06-01" },
  { id: "M003", name: "Cough Syrup", type: "Syrup", totalQuantity: 100, remainingStock: 45, purchaseDate: "2026-01-20", expiryDate: "2027-01-20" },
  { id: "M004", name: "Insulin Injection", type: "Injection", totalQuantity: 50, remainingStock: 8, purchaseDate: "2026-03-01", expiryDate: "2026-09-01" },
  { id: "M005", name: "Ibuprofen 400mg", type: "Tablet", totalQuantity: 300, remainingStock: 200, purchaseDate: "2026-02-10", expiryDate: "2028-02-10" },
  { id: "M006", name: "Vitamin D Syrup", type: "Syrup", totalQuantity: 80, remainingStock: 3, purchaseDate: "2026-01-05", expiryDate: "2027-07-05" },
  { id: "M007", name: "Metformin 500mg", type: "Tablet", totalQuantity: 400, remainingStock: 250, purchaseDate: "2026-02-20", expiryDate: "2028-02-20" },
  { id: "M008", name: "Omeprazole 20mg", type: "Tablet", totalQuantity: 150, remainingStock: 22, purchaseDate: "2026-03-05", expiryDate: "2027-09-05" },
  { id: "M009", name: "B-Complex Injection", type: "Injection", totalQuantity: 60, remainingStock: 40, purchaseDate: "2026-02-15", expiryDate: "2027-02-15" },
  { id: "M010", name: "Antacid Suspension", type: "Other", totalQuantity: 70, remainingStock: 5, purchaseDate: "2026-01-25", expiryDate: "2026-12-25" },
];

export const medicinesGiven: MedicineGiven[] = [
  { id: "MG001", patientId: "P001", patientName: "Ahmed Khan", medicineId: "M001", medicineName: "Paracetamol 500mg", quantityGiven: 10, date: "2026-03-10", notes: "Take twice daily" },
  { id: "MG002", patientId: "P001", patientName: "Ahmed Khan", medicineId: "M003", medicineName: "Cough Syrup", quantityGiven: 1, date: "2026-03-10", notes: "Before bed" },
  { id: "MG003", patientId: "P002", patientName: "Fatima Ali", medicineId: "M002", medicineName: "Amoxicillin 250mg", quantityGiven: 21, date: "2026-03-11", notes: "3 times daily for 7 days" },
  { id: "MG004", patientId: "P003", patientName: "Hassan Raza", medicineId: "M005", medicineName: "Ibuprofen 400mg", quantityGiven: 6, date: "2026-03-11", notes: "After meals" },
  { id: "MG005", patientId: "P004", patientName: "Ayesha Malik", medicineId: "M007", medicineName: "Metformin 500mg", quantityGiven: 30, date: "2026-03-09", notes: "One daily" },
  { id: "MG006", patientId: "P005", patientName: "Usman Tariq", medicineId: "M001", medicineName: "Paracetamol 500mg", quantityGiven: 6, date: "2026-03-12", notes: "As needed for fever" },
  { id: "MG007", patientId: "P005", patientName: "Usman Tariq", medicineId: "M008", medicineName: "Omeprazole 20mg", quantityGiven: 14, date: "2026-03-12", notes: "Before breakfast" },
  { id: "MG008", patientId: "P007", patientName: "Bilal Ahmed", medicineId: "M004", medicineName: "Insulin Injection", quantityGiven: 5, date: "2026-03-12", notes: "Daily injection" },
];

export function getStockStatus(remaining: number, total: number): "green" | "yellow" | "red" {
  const pct = (remaining / total) * 100;
  if (pct <= 10) return "red";
  if (pct <= 30) return "yellow";
  return "green";
}

export function getStockLabel(status: "green" | "yellow" | "red") {
  if (status === "green") return "Sufficient";
  if (status === "yellow") return "Medium";
  return "Low Stock";
}
