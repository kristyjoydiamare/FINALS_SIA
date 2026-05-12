const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');

const app = express();
const PORT = 3000;

// =====================================
// DATABASE FILE
// =====================================
const DATA_FILE = path.join(__dirname, 'data.json');

// =====================================
// MIDDLEWARE
// =====================================
app.use(cors());
app.use(express.json());

// =====================================
// SERVE FRONTEND
// =====================================
app.use(express.static(path.join(__dirname, 'public')));

// =====================================
// READ DATABASE
// =====================================
async function readData() {
  try {
    const data = await fs.readJson(DATA_FILE);
    return data;
  } catch (error) {
    return [];
  }
}

// =====================================
// WRITE DATABASE
// =====================================
async function writeData(data) {
  await fs.writeJson(DATA_FILE, data, {
    spaces: 2,
  });
}

// =====================================
// ROOT ROUTE
// =====================================
app.get('/', (req, res) => {
  res.send('EduTrack API is Running');
});

// =====================================
// GET ALL ATTENDANCE
// =====================================
app.get('/attendance', async (req, res) => {
  try {
    const data = await readData();

    res.status(200).json({
      success: true,
      total: data.length,
      records: data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch attendance',
      error: error.message,
    });
  }
});

// =====================================
// GET SINGLE ATTENDANCE
// =====================================
app.get('/attendance/:id', async (req, res) => {
  try {
    const data = await readData();

    const record = data.find((item) => item.id == req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
      });
    }

    res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch record',
      error: error.message,
    });
  }
});

// =====================================
// CREATE ATTENDANCE
// =====================================
app.post('/attendance', async (req, res) => {
  try {
    const { userId, role, type, time } = req.body;

    // VALIDATION
    if (!userId || !role || !type || !time) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    const data = await readData();

    const newRecord = {
      id: Date.now(),
      userId,
      role,
      type,
      time,
      createdAt: new Date(),
    };

    data.unshift(newRecord);

    await writeData(data);

    res.status(201).json({
      success: true,
      message: 'Attendance created successfully',
      record: newRecord,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create attendance',
      error: error.message,
    });
  }
});

// =====================================
// UPDATE ATTENDANCE
// =====================================
app.put('/attendance/:id', async (req, res) => {
  try {
    const { userId, role, type } = req.body;

    const data = await readData();

    const index = data.findIndex((item) => item.id == req.params.id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
      });
    }

    data[index] = {
      ...data[index],
      userId: userId || data[index].userId,
      role: role || data[index].role,
      type: type || data[index].type,
      updatedAt: new Date(),
    };

    await writeData(data);

    res.status(200).json({
      success: true,
      message: 'Attendance updated successfully',
      record: data[index],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update attendance',
      error: error.message,
    });
  }
});

// =====================================
// DELETE ATTENDANCE
// =====================================
app.delete('/attendance/:id', async (req, res) => {
  try {
    const data = await readData();

    const record = data.find((item) => item.id == req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
      });
    }

    const filteredData = data.filter((item) => item.id != req.params.id);

    await writeData(filteredData);

    res.status(200).json({
      success: true,
      message: 'Attendance deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete attendance',
      error: error.message,
    });
  }
});

// =====================================
// DELETE ALL ATTENDANCE
// =====================================
app.delete('/attendance', async (req, res) => {
  try {
    await writeData([]);

    res.status(200).json({
      success: true,
      message: 'All attendance records deleted',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete records',
      error: error.message,
    });
  }
});

// =====================================
// SERVER START
// =====================================
app.listen(PORT, () => {
  console.log(`
====================================
🚀 EduTrack Pro Backend Running
====================================

Server:
http://localhost:${PORT}

API Endpoints:

GET    /attendance
GET    /attendance/:id
POST   /attendance
PUT    /attendance/:id
DELETE /attendance/:id
DELETE /attendance

====================================
    `);
});
