const express = require('express');
const mysql = require('mysql2/promise');
require('dotenv').config();
const port = 3000;

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 100,
    queueLimit: 0,
};

const app = express();
app.use(express.json());

//start the server
app.listen(port, () => {
    console.log('Server running on port', port);
});

//Get all the appointment details
app.get('/allrestaurants', async (req,res) => {
    try {
        let connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute('SELECT * FROM restaurant');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({message: 'Server error for all restaurant names'});
    }
});

//Add new package
app.post('/addrestaurant', async (req, res) => {
    const { name, cuisine_type, location, rating, status} = req.body;
    try {
        let connection = await mysql.createConnection(dbConfig);
        await connection.execute('INSERT INTO restaurant (name, cuisine_type, location, rating, status) VALUES (?, ?, ?, ?, ?)', [name, cuisine_type, location, rating, status]);
        res.status(201).json({message: 'restaurant '+name+' added successfully'});
    } catch (err) {
        console.error(err);
        res.status(500).json({message: 'Server error - could not add new restaurant' +name});
    }
});

// Update package using POST
app.post('/updaterestaurant/:id', async (req, res) => {
    const id = req.params.id;
    const { name, cuisine_type, location, rating, status } = req.body;

    try {
        let connection = await mysql.createConnection(dbConfig);

        const [result] = await connection.execute(
            `UPDATE restaurant 
             SET name = ?, cuisine_type = ?, location = ?, rating = ?, status = ?
             WHERE id = ?`,
            [name, cuisine_type, location, rating, status, id]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ message: 'Restaurant not found' });
        } else {
            res.json({ message: 'Restaurant updated successfully' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error - could not update restaurant' });
    }
});

// Delete package using POST
app.post('/deleterestaurant/:id', async (req, res) => {
    const id = req.params.id;

    try {
        let connection = await mysql.createConnection(dbConfig);

        const [result] = await connection.execute(
            'DELETE FROM restaurant WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ message: 'Restaurant not found' });
        } else {
            res.json({ message: 'Restaurant deleted successfully' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error - could not delete restaurant' });
    }
});