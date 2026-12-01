const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const readData = () => {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
};

const writeData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
};

app.get('/api/schedules', (req, res) => {
  res.json(readData());
});

app.post('/api/schedules', (req, res) => {
  const schedules = readData();
  const newItem = { id: Date.now(), ...req.body };

  const isConflict = schedules.some(
    (s) =>
      s.day === newItem.day &&
      s.time === newItem.time &&
      (s.room === newItem.room || s.teacher === newItem.teacher)
  );

  if (isConflict) {
    return res.status(400).json({
      error: 'เวลาชนกัน! ห้องเรียนนี้หรือผู้สอนท่านนี้มีตารางในวันและเวลาดังกล่าวแล้ว'
    });
  }

  schedules.push(newItem);
  writeData(schedules);
  res.status(201).json(newItem);
});

app.delete('/api/schedules/:id', (req, res) => {
  let schedules = readData();
  schedules = schedules.filter((item) => item.id !== Number(req.params.id));
  writeData(schedules);
  res.json({ success: true });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
