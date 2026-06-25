const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    // Create Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      blood_type TEXT NOT NULL,
      ailments TEXT,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user'
    )`, (err) => {
      if (err) console.error('Error creating users table', err.message);
      else createAdminUser();
    });

    // Create Donors table (managed by admin)
    db.run(`CREATE TABLE IF NOT EXISTS donors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      blood_type TEXT NOT NULL,
      ailments TEXT
    )`, (err) => {
      if (err) console.error('Error creating donors table', err.message);
    });

    // Create Requests table (donor / receiver requests)
    db.run(`CREATE TABLE IF NOT EXISTS requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      blood_type TEXT NOT NULL,
      request_category TEXT NOT NULL, -- 'Donor' or 'Receiver'
      ailments TEXT,
      units INTEGER DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'Pending', -- 'Pending', 'Approved', 'Rejected'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )`, (err) => {
      if (err) console.error('Error creating requests table', err.message);
    });

    // Create Notifications table
    db.run(`CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0, -- 0 for false, 1 for true
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )`, (err) => {
      if (err) console.error('Error creating notifications table', err.message);
    });
  });
}

function createAdminUser() {
  const adminEmail = 'admin@bloodbank.com';
  db.get('SELECT * FROM users WHERE email = ?', [adminEmail], (err, row) => {
    if (err) {
      console.error('Error checking admin user', err.message);
      return;
    }
    const hashedPassword = bcrypt.hashSync('adminpassword123', 10);
    if (!row) {
      db.run(`INSERT INTO users (name, age, email, phone, blood_type, ailments, password, role)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        ['Admin User', 35, adminEmail, '9876543210', 'O+', 'None', hashedPassword, 'admin'],
        (err) => {
          if (err) console.error('Error creating admin user', err.message);
          else console.log('Admin user pre-configured successfully.');
        }
      );
    } else {
      // Enforce admin password and role
      db.run('UPDATE users SET password = ?, role = ? WHERE email = ?', [hashedPassword, 'admin', adminEmail], (err) => {
        if (err) console.error('Error updating admin credentials:', err.message);
        else console.log('Admin credentials updated and verified successfully.');
      });
    }
  });
}

module.exports = db;
