
const mysql = require('mysql2/promise');

let db;

async function createDB() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: ''
        });
        await connection.execute(
            `CREATE DATABASE IF NOT EXISTS RetailStore`
        );
        console.log('Database created successfully or already exists');

    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

async function connectDB() {
    if (db) return;
    try {
        db = mysql.createPool({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'RetailStore',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        const [rows] = await db.execute(
            `SELECT 'DB connected successfully' AS RESULT`
        );

        console.log(rows[0].RESULT);

    } catch (error) {
        throw error;
    }
}

async function createTables() {
    try {
        await db.execute(`
            CREATE TABLE IF NOT EXISTS Suppliers (
                SupplierID INT PRIMARY KEY AUTO_INCREMENT,
                SupplierName TEXT,
                ContactNumber TEXT
            )
        `);

        await db.execute(`
            CREATE TABLE IF NOT EXISTS Products (
                ProductID INT PRIMARY KEY AUTO_INCREMENT,
                ProductName TEXT,
                Price DECIMAL(10, 2),
                StockQuantity INT,
                SupplierID INT,
                FOREIGN KEY (SupplierID)
                REFERENCES Suppliers(SupplierID)
            )
        `);
        await db.execute(`
            CREATE TABLE IF NOT EXISTS Sales (
                SaleID INT PRIMARY KEY AUTO_INCREMENT,
                ProductID INT,
                QuantitySold INT,
                SaleDate DATE,
                FOREIGN KEY (ProductID)
                REFERENCES Products(ProductID)
            )
        `);

        console.log('All tables created successfully or already exist');

    } catch (error) {
        throw error;
    }
}

function getDB() {
    if (!db) {
        throw new Error('Database is not connected');
    }
    return db;
}

async function closeDB() {
    if (db) {
        await db.end();
        db = undefined;
        console.log('Database connection closed');
    }
}

module.exports = {createDB,connectDB,createTables,getDB,closeDB
};
