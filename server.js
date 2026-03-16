const express = require('express');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'employees.json');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ─── Data Helpers ───────────────────────────────────────────────────────────────
function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    const initial = { employees: getSeedData() };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function getSeedData() {
  return [
    { id: uuidv4(), nip: 'EMP001', nama: 'Budi Santoso', jabatan: 'Software Engineer', departemen: 'Teknologi', email: 'budi.santoso@company.com', telepon: '081234567890', tanggalMasuk: '2020-03-15', status: 'Aktif', gaji: 12000000, foto: null },
    { id: uuidv4(), nip: 'EMP002', nama: 'Siti Rahayu', jabatan: 'HR Manager', departemen: 'Sumber Daya Manusia', email: 'siti.rahayu@company.com', telepon: '081234567891', tanggalMasuk: '2019-07-01', status: 'Aktif', gaji: 15000000, foto: null },
    { id: uuidv4(), nip: 'EMP003', nama: 'Ahmad Fauzi', jabatan: 'Product Manager', departemen: 'Produk', email: 'ahmad.fauzi@company.com', telepon: '081234567892', tanggalMasuk: '2021-01-10', status: 'Aktif', gaji: 18000000, foto: null },
    { id: uuidv4(), nip: 'EMP004', nama: 'Dewi Lestari', jabatan: 'UI/UX Designer', departemen: 'Desain', email: 'dewi.lestari@company.com', telepon: '081234567893', tanggalMasuk: '2022-05-20', status: 'Aktif', gaji: 11000000, foto: null },
    { id: uuidv4(), nip: 'EMP005', nama: 'Riko Pratama', jabatan: 'Data Analyst', departemen: 'Teknologi', email: 'riko.pratama@company.com', telepon: '081234567894', tanggalMasuk: '2021-09-08', status: 'Aktif', gaji: 13000000, foto: null },
    { id: uuidv4(), nip: 'EMP006', nama: 'Maya Indah', jabatan: 'Finance Officer', departemen: 'Keuangan', email: 'maya.indah@company.com', telepon: '081234567895', tanggalMasuk: '2018-11-25', status: 'Aktif', gaji: 10000000, foto: null },
    { id: uuidv4(), nip: 'EMP007', nama: 'Hendra Wijaya', jabatan: 'Backend Developer', departemen: 'Teknologi', email: 'hendra.wijaya@company.com', telepon: '081234567896', tanggalMasuk: '2020-08-12', status: 'Cuti', gaji: 14000000, foto: null },
    { id: uuidv4(), nip: 'EMP008', nama: 'Rina Kusuma', jabatan: 'Marketing Specialist', departemen: 'Pemasaran', email: 'rina.kusuma@company.com', telepon: '081234567897', tanggalMasuk: '2023-02-14', status: 'Aktif', gaji: 9000000, foto: null },
  ];
}

// ─── API Routes ──────────────────────────────────────────────────────────────────

// GET all employees
app.get('/api/employees', (req, res) => {
  const { search, departemen, status } = req.query;
  let { employees } = readData();

  if (search) {
    const q = search.toLowerCase();
    employees = employees.filter(e =>
      e.nama.toLowerCase().includes(q) ||
      e.nip.toLowerCase().includes(q) ||
      e.jabatan.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q)
    );
  }
  if (departemen) employees = employees.filter(e => e.departemen === departemen);
  if (status) employees = employees.filter(e => e.status === status);

  res.json({ success: true, data: employees, total: employees.length });
});

// GET stats
app.get('/api/stats', (req, res) => {
  const { employees } = readData();
  const stats = {
    total: employees.length,
    aktif: employees.filter(e => e.status === 'Aktif').length,
    cuti: employees.filter(e => e.status === 'Cuti').length,
    nonAktif: employees.filter(e => e.status === 'Non-Aktif').length,
    totalGaji: employees.filter(e => e.status === 'Aktif').reduce((s, e) => s + e.gaji, 0),
    byDepartemen: employees.reduce((acc, e) => {
      acc[e.departemen] = (acc[e.departemen] || 0) + 1;
      return acc;
    }, {})
  };
  res.json({ success: true, data: stats });
});

// GET single employee
app.get('/api/employees/:id', (req, res) => {
  const { employees } = readData();
  const emp = employees.find(e => e.id === req.params.id);
  if (!emp) return res.status(404).json({ success: false, message: 'Karyawan tidak ditemukan' });
  res.json({ success: true, data: emp });
});

// POST create employee
app.post('/api/employees', (req, res) => {
  const data = readData();
  const { nip, nama, jabatan, departemen, email, telepon, tanggalMasuk, status, gaji } = req.body;

  if (!nip || !nama || !jabatan || !departemen || !email) {
    return res.status(400).json({ success: false, message: 'Field wajib tidak lengkap' });
  }

  const exists = data.employees.find(e => e.nip === nip || e.email === email);
  if (exists) return res.status(400).json({ success: false, message: 'NIP atau Email sudah terdaftar' });

  const newEmp = {
    id: uuidv4(), nip, nama, jabatan, departemen, email,
    telepon: telepon || '', tanggalMasuk: tanggalMasuk || new Date().toISOString().split('T')[0],
    status: status || 'Aktif', gaji: parseInt(gaji) || 0, foto: null
  };

  data.employees.push(newEmp);
  writeData(data);
  res.status(201).json({ success: true, data: newEmp, message: 'Karyawan berhasil ditambahkan' });
});

// PUT update employee
app.put('/api/employees/:id', (req, res) => {
  const data = readData();
  const idx = data.employees.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Karyawan tidak ditemukan' });

  const updated = { ...data.employees[idx], ...req.body, id: req.params.id };
  if (updated.gaji) updated.gaji = parseInt(updated.gaji);
  data.employees[idx] = updated;
  writeData(data);
  res.json({ success: true, data: updated, message: 'Data karyawan berhasil diperbarui' });
});

// DELETE employee
app.delete('/api/employees/:id', (req, res) => {
  const data = readData();
  const idx = data.employees.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Karyawan tidak ditemukan' });

  const deleted = data.employees.splice(idx, 1)[0];
  writeData(data);
  res.json({ success: true, message: `Karyawan ${deleted.nama} berhasil dihapus` });
});

// Serve index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 Sistem Informasi Karyawan berjalan di http://localhost:${PORT}`);
  console.log(`📁 Data tersimpan di: ${DATA_FILE}\n`);
});
