const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');


app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Endpoints
app.get('/api/bookings', (req, res) => {
    try {
        const bookings = db.prepare('SELECT * FROM Bookings ORDER BY created_at DESC').all();
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/bookings', (req, res) => {
    const { hall, date, name } = req.body;
    if (!hall || !date || !name) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    try {
        // Double booking check: same hall and same date
        const existing = db.prepare('SELECT id FROM Bookings WHERE hall = ? AND date = ?').get(hall, date);
        if (existing) {
            return res.status(409).json({ error: 'Already Booked' });
        }

        const info = db.prepare('INSERT INTO Bookings (hall, date, name) VALUES (?, ?, ?)')
                      .run(hall, date, name);
        res.json({ message: 'Booking Saved', id: info.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/bookings/:id', (req, res) => {
    const { id } = req.params;
    try {
        const result = db.prepare('DELETE FROM Bookings WHERE id = ?').run(id);
        if (result.changes > 0) {
            res.json({ message: 'Booking Deleted' });
        } else {
            res.status(404).json({ error: 'Booking not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
