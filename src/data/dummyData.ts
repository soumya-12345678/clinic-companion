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

// REMOVED: export const patients = [...]
// REMOVED: export const medicines = [...]
// REMOVED: export const medicinesGiven = [...]

export function getStockStatus(remaining: number, total: number): "green" | "yellow" | "red" {
  if (total === 0) return "red"; // Prevent division by zero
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