const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { createObjectCsvWriter } = require('csv-writer');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001; // Change to 3002 if your previous setup used 3002
const DATA_DIR = path.join(__dirname, 'data');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

let db = {
  patients: [],
  medicines: [],
  medicinesGiven: []
};

const headers = {
  patients: [
    { id: 'id', title: 'id' }, { id: 'name', title: 'name' }, { id: 'age', title: 'age' },
    { id: 'gender', title: 'gender' }, { id: 'phone', title: 'phone' }, 
    { id: 'address', title: 'address' }, { id: 'dateOfVisit', title: 'dateOfVisit' }
  ],
  medicines: [
    { id: 'id', title: 'id' }, { id: 'formulation', title: 'formulation' }, 
    { id: 'brandName', title: 'brandName' }, { id: 'contentName', title: 'contentName' }, 
    { id: 'batchNumber', title: 'batchNumber' }, { id: 'totalQuantity', title: 'totalQuantity' }, 
    { id: 'remainingStock', title: 'remainingStock' }, { id: 'pricePerUnit', title: 'pricePerUnit' }, 
    { id: 'purchaseDate', title: 'purchaseDate' }, { id: 'expiryDate', title: 'expiryDate' }
  ],
  medicinesGiven: [
    { id: 'id', title: 'id' }, { id: 'patientId', title: 'patientId' }, { id: 'patientName', title: 'patientName' },
    { id: 'medicineId', title: 'medicineId' }, { id: 'brandName', title: 'brandName' },
    { id: 'quantityGiven', title: 'quantityGiven' }, { id: 'totalPrice', title: 'totalPrice' }, 
    { id: 'date', title: 'date' }, { id: 'notes', title: 'notes' }
  ]
};

const loadCSV = (fileName, key) => {
  return new Promise((resolve) => {
    const filePath = path.join(DATA_DIR, fileName);
    if (!fs.existsSync(filePath)) return resolve([]);
    
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        db[key] = results.map(item => ({
          ...item,
          age: item.age ? Number(item.age) : undefined,
          totalQuantity: item.totalQuantity ? Number(item.totalQuantity) : undefined,
          remainingStock: item.remainingStock ? Number(item.remainingStock) : undefined,
          pricePerUnit: item.pricePerUnit ? Number(item.pricePerUnit) : undefined,
          quantityGiven: item.quantityGiven ? Number(item.quantityGiven) : undefined,
          totalPrice: item.totalPrice ? Number(item.totalPrice) : undefined,
        }));
        resolve();
      });
  });
};

const saveCSV = async (fileName, key) => {
  const csvWriter = createObjectCsvWriter({
    path: path.join(DATA_DIR, fileName),
    header: headers[key]
  });
  await csvWriter.writeRecords(db[key]);
};

// --- PATIENTS ---
app.get('/api/patients', (req, res) => res.json(db.patients));
app.post('/api/patients', async (req, res) => {
  const newPatient = { ...req.body, id: `P${String(db.patients.length + 1).padStart(3, "0")}` };
  db.patients.push(newPatient);
  await saveCSV('patients.csv', 'patients');
  res.json(newPatient);
});
app.put('/api/patients/:id', async (req, res) => {
  const index = db.patients.findIndex(p => p.id === req.params.id);
  if (index !== -1) {
    db.patients[index] = { ...db.patients[index], ...req.body };
    await saveCSV('patients.csv', 'patients');
    res.json(db.patients[index]);
  } else res.status(404).json({ error: 'Not found' });
});
app.delete('/api/patients/:id', async (req, res) => {
  db.patients = db.patients.filter(p => p.id !== req.params.id);
  await saveCSV('patients.csv', 'patients');
  res.json({ success: true });
});

// --- MEDICINES ---
app.get('/api/medicines', (req, res) => res.json(db.medicines));
app.post('/api/medicines', async (req, res) => {
  const newMedicine = { ...req.body, id: `M${String(db.medicines.length + 1).padStart(3, "0")}` };
  db.medicines.push(newMedicine);
  await saveCSV('medicines.csv', 'medicines');
  res.json(newMedicine);
});
app.put('/api/medicines/:id', async (req, res) => {
  const index = db.medicines.findIndex(m => m.id === req.params.id);
  if (index !== -1) {
    db.medicines[index] = { ...db.medicines[index], ...req.body };
    await saveCSV('medicines.csv', 'medicines');
    res.json(db.medicines[index]);
  } else res.status(404).json({ error: 'Not found' });
});
app.delete('/api/medicines/:id', async (req, res) => {
  db.medicines = db.medicines.filter(m => m.id !== req.params.id);
  await saveCSV('medicines.csv', 'medicines');
  res.json({ success: true });
});

// --- MEDICINES GIVEN ---
app.get('/api/medicinesGiven', (req, res) => res.json(db.medicinesGiven));
app.post('/api/medicinesGiven', async (req, res) => {
  const newRecord = { ...req.body, id: `MG${String(db.medicinesGiven.length + 1).padStart(3, "0")}` };
  db.medicinesGiven.unshift(newRecord); 
  await saveCSV('medicines_given.csv', 'medicinesGiven');
  res.json(newRecord);
});

Promise.all([
  loadCSV('patients.csv', 'patients'),
  loadCSV('medicines.csv', 'medicines'),
  loadCSV('medicines_given.csv', 'medicinesGiven')
]).then(() => {
  app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
});