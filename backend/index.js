const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const dbFile = path.join(__dirname, 'data', 'db.json');
function readDB(){ try { return JSON.parse(fs.readFileSync(dbFile)); } catch(e){ return { transactions: [] }; } }
function writeDB(data){ fs.writeFileSync(dbFile, JSON.stringify(data, null, 2)); }

// multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, path.join(__dirname, 'uploads')); },
  filename: function (req, file, cb) { const unique = Date.now() + '-' + Math.floor(Math.random()*10000); cb(null, unique + '-' + file.originalname.replace(/\s+/g,'_')); }
});
const upload = multer({ storage });

app.get('/api/hello', (req, res) => res.json({ ok:true, msg: 'Tahweela backend up' }));

app.post('/api/transactions', upload.single('proof'), (req, res) => {
  const body = req.body;
  const file = req.file;
  const db = readDB();
  const id = Date.now().toString();
  const tx = {
    id,
    vodafone: body.vodafone || null,
    amount: body.amount || null,
    instapayOption: body.instapayOption || null,
    instapayValue: body.instapayValue || null,
    agreed: body.agreed === 'true' || body.agreed === true,
    proofUrl: file ? ('/uploads/' + file.filename) : null,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  db.transactions.unshift(tx);
  writeDB(db);
  res.json({ ok:true, txId: id, message: 'تم استلام الطلب' });
});

app.get('/api/transactions', (req, res) => {
  const db = readDB();
  res.json(db.transactions);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Tahweela backend running on', PORT));
