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
  formulation: string;
  brandName: string;
  contentName: string;
  batchNumber: string;
  totalQuantity: number;
  remainingStock: number;
  pricePerUnit: number;
  purchaseDate: string;
  expiryDate: string;
}

export interface MedicineGiven {
  id: string;
  patientId: string;
  patientName: string;
  medicineId: string;
  brandName: string; 
  quantityGiven: number;
  totalPrice: number;
  date: string;
  notes: string;
}

export function getStockStatus(remaining: number, total: number): "green" | "yellow" | "red" {
  if (remaining < 5) return "red";
  if (remaining < 10) return "yellow";
  return "green";
}

export function getStockLabel(status: "green" | "yellow" | "red") {
  if (status === "green") return "Sufficient";
  if (status === "yellow") return "Medium";
  return "Low Stock";
}