const Database = require('better-sqlite3');
const db = new Database('bookings.db', { verbose: console.log });

// Create the Bookings table
const createTable = `
CREATE TABLE IF NOT EXISTS Bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hall TEXT NOT NULL,
    date TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);`;

db.exec(createTable);

console.log('Database and Bookings table created successfully.');

// Insert a sample record (optional, but good for verification)
// db.prepare('INSERT INTO Bookings (hall, date, name) VALUES (?, ?, ?)').run('Main Hall', '2026-05-20', 'John Doe');

db.close();
