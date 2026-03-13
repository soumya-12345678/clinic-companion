const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { createObjectCsvWriter } = require('csv-writer');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const DATA_DIR = path.join(__dirname, 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

// In-memory data store
let db = {
  patients: [],
  medicines: [],
  medicinesGiven: []
};

// CSV Headers definition
const headers = {
  patients: [
    { id: 'id', title: 'id' }, { id: 'name', title: 'name' }, { id: 'age', title: 'age' },
    { id: 'gender', title: 'gender' }, { id: 'phone', title: 'phone' }, 
    { id: 'address', title: 'address' }, { id: 'dateOfVisit', title: 'dateOfVisit' }
  ],
  medicines: [
    { id: 'id', title: 'id' }, { id: 'name', title: 'name' }, { id: 'type', title: 'type' },
    { id: 'totalQuantity', title: 'totalQuantity' }, { id: 'remainingStock', title: 'remainingStock' },
    { id: 'purchaseDate', title: 'purchaseDate' }, { id: 'expiryDate', title: 'expiryDate' }
  ],
  medicinesGiven: [
    { id: 'id', title: 'id' }, { id: 'patientId', title: 'patientId' }, { id: 'patientName', title: 'patientName' },
    { id: 'medicineId', title: 'medicineId' }, { id: 'medicineName', title: 'medicineName' },
    { id: 'quantityGiven', title: 'quantityGiven' }, { id: 'date', title: 'date' }, { id: 'notes', title: 'notes' }
  ]
};

// Helper: Read CSV
const loadCSV = (fileName, key) => {
  return new Promise((resolve) => {
    const filePath = path.join(DATA_DIR, fileName);
    if (!fs.existsSync(filePath)) return resolve([]);
    
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        // Parse numbers correctly
        db[key] = results.map(item => ({
          ...item,
          age: item.age ? Number(item.age) : undefined,
          totalQuantity: item.totalQuantity ? Number(item.totalQuantity) : undefined,
          remainingStock: item.remainingStock ? Number(item.remainingStock) : undefined,
          quantityGiven: item.quantityGiven ? Number(item.quantityGiven) : undefined,
        }));
        resolve();
      });
  });
};

// Helper: Save CSV
const saveCSV = async (fileName, key) => {
  const csvWriter = createObjectCsvWriter({
    path: path.join(DATA_DIR, fileName),
    header: headers[key]
  });
  await csvWriter.writeRecords(db[key]);
};

// --- ROUTES ---

// Patients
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

// Medicines
app.get('/api/medicines', (req, res) => res.json(db.medicines));

// Add to server.js
app.use(express.static(path.join(__dirname, '../dist')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../dist/index.html')));
// (Implement similar POST/PUT/DELETE for medicines and medicinesGiven based on the pattern above)

// Initialize and Start
Promise.all([
  loadCSV('patients.csv', 'patients'),
  loadCSV('medicines.csv', 'medicines'),
  loadCSV('medicines_given.csv', 'medicinesGiven')
]).then(() => {
  app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
});