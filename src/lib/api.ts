import { Patient, Medicine, MedicineGiven } from "@/data/dummyData";

const API_URL = "http://localhost:3001/api";

export const api = {
  // --- Patients API ---
  getPatients: async (): Promise<Patient[]> => 
    fetch(`${API_URL}/patients`).then(r => r.json()),
  createPatient: async (data: Partial<Patient>): Promise<Patient> => 
    fetch(`${API_URL}/patients`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
  updatePatient: async (id: string, data: Partial<Patient>): Promise<Patient> => 
    fetch(`${API_URL}/patients/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
  deletePatient: async (id: string): Promise<void> => 
    fetch(`${API_URL}/patients/${id}`, { method: "DELETE" }).then(r => r.json()),
  
  // --- Medicines API ---
  getMedicines: async (): Promise<Medicine[]> => 
    fetch(`${API_URL}/medicines`).then(r => r.json()),
  createMedicine: async (data: Partial<Medicine>): Promise<Medicine> => 
    fetch(`${API_URL}/medicines`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
  updateMedicine: async (id: string, data: Partial<Medicine>): Promise<Medicine> => 
    fetch(`${API_URL}/medicines/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
  deleteMedicine: async (id: string): Promise<void> => 
    fetch(`${API_URL}/medicines/${id}`, { method: "DELETE" }).then(r => r.json()),

  // --- Medicines Given API ---
  getMedicinesGiven: async (): Promise<MedicineGiven[]> => 
    fetch(`${API_URL}/medicinesGiven`).then(r => r.json()),
  createMedicineGiven: async (data: Partial<MedicineGiven>): Promise<MedicineGiven> => 
    fetch(`${API_URL}/medicinesGiven`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
};