// Part (3)  form 1: 16

const {
    getDB,
    createDB,
    connectDB,
    createTables,
    closeDB
} = require('./db.js');
async function bootstrap(app) {
    try {
        // (1)
        await createDB();
        await connectDB();
        await createTables();

        //(2) CRUD Operations for products
        // Create a new product
        app.post('/products', async (req, res) => {
            try {
                const { ProductName, Price, StockQuantity, SupplierID } = req.body;

                if (!ProductName || !Price || !StockQuantity || !SupplierID)
                    return res.status(400).json({ error: 'Missing required fields' });

                const [result] = await getDB().execute(
                    `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES(?,?,?,?)`,
                    [ProductName, Price, StockQuantity, SupplierID]
                );
                res.status(201).json({
                    success: true,
                    message: 'Product created successfully',
                    data: result[0]
                });


            } catch (error) {
                console.error('Error creating product:', error.message);
                res.status(500).json({ error: 'Internal server error' });
            }
        });
        // Retrieve all products
        app.get('/products', async (req, res) => {
            try {
                const [result] = await getDB().execute(`SELECT * FROM PRODUCTS`);
                if (result.length === 0) {
                    return res.status(404).json({ error: 'No products found' });
                }

                res.status(200).json({
                    success: true,
                    message: "products found",
                    data: result
                });

            } catch (error) {
                console.error('Error retrieving products:', error.message);
                res.status(500).json({ error: 'Internal server error' });
            }
        })
        // Retrieve a product by ID
        app.get('/products/:id', async (req, res) => {
            try {
                const { id } = req.params;
                const [product] = await getDB().execute(`SELECT * FROM PRODUCTS WHERE PRODUCTID = ?`,
                    [id]);
                if (product.length == 0) {
                    return res.status(404).json({ message: 'product not found' })
                }
                return res.status(200).json(product)
            }
            catch (error) {
                console.error('Error retrieving products:', error.message);
                res.status(500).json({ error: 'Internal server error' });
            }
        })
        // Update a product
        app.put('/products/:id', async (req, res) => {
            try {
                const { id } = req.params;
                const { ProductName, Price, StockQuantity, SupplierID } = req.body;
                if (ProductName === undefined ||
                    Price === undefined ||
                    StockQuantity === undefined ||
                    SupplierID === undefined) {
                    return res.status(400).json({
                        error: "enter all fields"
                    })
                }
                const [product] = await getDB().execute(
                    `SELECT ProductID FROM Products WHERE ProductID = ?`,
                    [id]
                );
                if (product.length == 0) {
                    return res.status(404).json({ message: 'product not found' })
                }
                const [result] = await getDB().execute(
                    `UPDATE Products SET ProductName=?, Price=?, StockQuantity = ?,SupplierID = ?
                WHERE ProductID = ?`,
                    [
                        ProductName,
                        Price,
                        StockQuantity,
                        SupplierID,
                        id
                    ]
                );
                res.status(200).json({
                    success: true,
                    message: 'Product updated successfully'
                });
            } catch (error) {
                console.error('Error updating product:', error.message);

                res.status(500).json({
                    error: 'Internal server error'
                });
            }
        });
        // Delete a product
        app.delete('/products/:id', async (req, res) => {
            try {
                const { id } = req.params;
                const [result] = await getDB().execute(
                    `DELETE FROM Products WHERE ProductID= ?`,
                    [id]
                );
                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        error: 'Product not found'
                    });
                }

                res.status(200).json({
                    success: true,
                    message: 'Product deleted successfully'
                });
            }
            catch (error) {
                console.error('Error deleting product:', error.message);
                res.status(500).json({
                    error: 'Internal server error'
                });
            }
        });

        // Create a Supplier
        app.post('/suppliers', async (req, res) => {
            try {
                const { SupplierName, ContactNumber } = req.body;
                if (!SupplierName || !ContactNumber) {
                    return res.status(400).json({
                        error: 'Missing fields'
                    });
                }
                const [result] = await getDB().execute(
                    `INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?,?)`,
                    [SupplierName, ContactNumber]
                );
                res.status(201).json({
                    success: true,
                    message: 'Supplier created successfully',
                    data: {
                        SupplierID: result.insertId
                    }
                });
            } catch (error) {
                console.error('Error creating supplier:', error.message);

                res.status(500).json({
                    error: 'Internal server error'
                });
            }
        });

        // Retrieve all suppliers
        app.get('/suppliers', async (req, res) => {
            try {
                const [result] = await getDB().execute(
                    `SELECT * FROM Suppliers`
                );

                res.status(200).json({
                    success: true,
                    message: 'Suppliers retrieved successfully',
                    data: result
                });

            } catch (error) {
                console.error('Error retrieving suppliers:', error.message);

                res.status(500).json({
                    error: 'Internal server error'
                });

            }

        });
        app.put('/suppliers/:id', async (req, res) => {
            try {
                const { id } = req.params;
                const { SupplierName, ContactNumber } = req.body;
                if (SupplierName === undefined || ContactNumber === undefined
                ) {
                    return res.status(400).json({
                        error: 'Enter all required fields'
                    });
                }
                const [supplier] = await getDB().execute(
                    `SELECT SupplierID FROM Suppliers WHERE SupplierID = ?`,
                    [id]
                );

                if (supplier.length === 0) {
                    return res.status(404).json({
                        error: 'Supplier not found'
                    });
                }
                const [result] = await getDB().execute(
                    `UPDATE Suppliers SET SupplierName = ?, ContactNumber = ?
                     WHERE SupplierID = ?`,
                    [SupplierName, ContactNumber, id]
                );

                res.status(200).json({
                    success: true,
                    message: 'Supplier updated successfully'
                });

            } catch (error) {
                console.error('Error updating supplier:', error.message);

                res.status(500).json({
                    error: 'Internal server error'
                });
            }
        });

        // Delete a supplier
        app.delete('/suppliers/:id', async (req, res) => {
            try {
                const { id } = req.params;
                const [result] = await getDB().execute(
                    `DELETE FROM Suppliers WHERE SupplierID = ?`,
                    [id]
                );

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        error: 'Supplier not found'
                    });
                }
                res.status(200).json({
                    success: true,
                    message: 'Supplier deleted successfully'
                });
            } catch (error) {
                console.error('Error deleting supplier:', error.message);

                res.status(500).json({
                    error: 'Internal server error'
                });
            }
        });

        // record a sale
        app.post('/sales', async (req, res) => {
            try {
                const { ProductID, QuantitySold, SaleDate } = req.body;

                if (ProductID === undefined || QuantitySold === undefined || !SaleDate) {
                    return res.status(400).json({
                        error: 'Missing required fields'
                    });
                }
                const [product] = await getDB().execute(
                    `SELECT ProductID FROM Products WHERE ProductID = ?`,
                    [ProductID]
                );

                if (product.length === 0) {
                    return res.status(404).json({
                        error: 'Product not found'
                    });
                }

                const [result] = await getDB().execute(
                    `INSERT INTO Sales (ProductID, QuantitySold, SaleDate)
             VALUES (?, ?, ?)`,
                    [ProductID, QuantitySold, SaleDate]
                );

                res.status(201).json({
                    success: true,
                    message: 'Sale recorded successfully',
                    data: {
                        SaleID: result.insertId,
                        ProductID,
                        QuantitySold,
                        SaleDate
                    }
                });

            } catch (error) {
                console.error('Error recording sale:', error.message);

                res.status(500).json({
                    error: 'Internal server error'
                });
            }
        });

        // Retrieve all sales
        app.get('/sales', async (req, res) => {
            try {
                const [result] = await getDB().execute(
                    `SELECT * FROM Sales`
                );

                res.status(200).json({
                    success: true,
                    message: 'Sales retrieved successfully',
                    data: result
                });

            } catch (error) {
                console.error('Error retrieving sales:', error.message);

                res.status(500).json({
                    error: 'Internal server error'
                });
            }
        });

        // Retrieve sales for a specific product
        app.get('/sales/product/:productId', async (req, res) => {
            try {
                const { productId } = req.params;
                const [product] = await getDB().execute(
                    `SELECT ProductID FROM Products
                     WHERE ProductID = ?`,
                    [productId]
                );
                if (product.length === 0) {
                    return res.status(404).json({
                        error: 'Product not found'
                    });
                }
                const [result] = await getDB().execute(
                    `SELECT * FROM Sales
                     WHERE ProductID = ?`,
                    [productId]
                );
                res.status(200).json({
                    success: true,
                    message: 'Product sales retrieved successfully',
                    data: result
                });

            } catch (error) {
                console.error('Error retrieving product sales:', error.message);

                res.status(500).json({
                    error: 'Internal server error'
                });
            }
        });
        // (5) Add a Category column to the Products table.
        app.post('/products/add-category', async (req, res) => {
            try {
                await getDB().execute(`
                    ALTER TABLE Products ADD COLUMN Category VARCHAR(50)`);
                res.status(200).json({
                    success: true,
                    message: 'Category column added successfully'
                });

            } catch (error) {
                console.error(error.message);

                res.status(500).json({
                    error: 'Failed to add Category column'
                });
            }
        });
        // Remove the Category column
        app.delete('/table/products/remove-category', async (req, res) => {
            try {
                await getDB().execute(
                    `ALTER TABLE Products DROP COLUMN Category`);
                res.status(200).json({
                    success: true,
                    message: 'Category column removed successfully'
                });

            } catch (error) {
                console.error(error.message);

                res.status(500).json({
                    error: 'Failed to remove Category column'
                });
            }
        });

        //Change ContactNumber to VARCHAR(15).
        app.put('/table/suppliers/contact-number', async (req, res) => {
            try {
                await getDB().execute(
                    `ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15)`
                );

                res.status(200).json({
                    success: true,
                    message: 'ContactNumber changed successfully'
                });

            } catch (error) {
                console.error(error.message);

                res.status(500).json({
                    error: 'Failed to modify ContactNumber'
                });
            }
        });
        // Add NOT NULL constraint to ProductName
        app.put('/table/products/product-name', async (req, res) => {
            try {
                await getDB().execute(
                    `ALTER TABLE Products MODIFY COLUMN ProductName VARCHAR(255) NOT NULL`
                );
                res.status(200).json({
                    success: true,
                    message: ' constraint added successfully'
                });

            } catch (error) {
                console.error(error.message);
                res.status(500).json({
                    error: 'Failed to add the constraint'
                });
            }
        });

        // (6) Insert supplier, products, and sale
        app.post('/insert-data', async (req, res) => {
            try {
                // (1) Add supplier
                const [supplierResult] = await getDB().execute(
                    `INSERT INTO Suppliers (SupplierName, ContactNumber)VALUES (?, ?)`,
                    ['FreshFoods', '01001234567']
                );
                const supplierID = supplierResult.insertId;

                // (2) Add products
                const products = [
                    ['Milk', 15.00, 50],
                    ['Bread', 10.00, 30],
                    ['Eggs', 20.00, 40]
                ];

                let milkID;
                for (const product of products) {
                    const [result] = await getDB().execute(
                        `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)`,
                        [...product, supplierID]
                    );
                    if (product[0] === 'Milk') {
                        milkID = result.insertId;
                    }
                }
                // (3)
                await getDB().execute(
                    `INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)`,
                    [milkID, 2, '2025-05-20']
                );

                res.status(201).json({
                    success: true,
                    message: 'Supplier, products, and sale inserted successfully'
                });

            } catch (error) {
                console.error('Error inserting data:', error.message);

                res.status(500).json({
                    error: 'Failed to insert data'
                });
            }
        });

        //(7) Update the bread price
        app.put('/products-table/bread-price', async (req, res) => {
            try {
                const [result] = await getDB().execute(
                    `UPDATE Products SET Price=? WHERE ProductName=?`,
                    [25.00, 'Bread']
                );

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: 'Bread product not found'
                    });
                }

                res.status(200).json({
                    success: true,
                    message: 'Price updated successfully'
                });
            } catch (error) {
                console.error(error.message);
                res.status(500).json({
                    error: 'Failed to update the price'
                });
            }
        });

        // (8) delete the product eggs
        app.delete('/product-table/delete-eggs', async (req, res) => {
            try {
                const [result] = await getDB().execute(`DELETE FROM Products WHERE ProductName = ?`,
                    ['Eggs'])
                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: 'Eggs product not found'
                    });
                }
                res.status(200).json({
                    success: true,
                    message: 'Eggs deleted successfully'
                });
            } catch (error) {
                console.error(error.message);
                res.status(500).json({
                    error: 'Failed to delete Eggs'
                });
            }
        })

        // (9) Get total quantity sold
        app.get("/total-quantity", async (req, res) => {
            try {
                const [result] = await getDB().execute(
                    `SELECT p.ProductID, p.ProductName,
                SUM(s.QuantitySold) as totalQuantitySold FROM Products p INNER JOIN Sales s
                ON p.ProductID = s.ProductID
                GROUP BY p.ProductID, p.ProductName
                `
                )
                res.status(200).json({
                    success: true,
                    data: result
                });
            } catch (error) {
                console.error(error.message);

                res.status(500).json({
                    error: 'Failed to retrieve total quantity sold'
                });
            }
        })

        //(10)  retrieve the product with the highest stock quantity
        app.get('/reports/highest-stock', async (req, res) => {
            try {
                const [result] = await getDB().execute(
                    `SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1`
                );
                res.status(200).json({
                    success: true,
                    data: result
                });

            } catch (error) {
                console.error(error.message);

                res.status(500).json({
                    error: 'Failed to retrieve product'
                });
            }
        });

        // (11) retrieve suppliers whose names start with 'F
        app.get('/reports/suppliers-start-f', async (req, res) => {
            try {
                const [result] = await getDB().execute(
                    `SELECT *
             FROM Suppliers
             WHERE SupplierName LIKE 'F%'`
                );

                res.status(200).json({
                    success: true,
                    data: result
                });

            } catch (error) {
                console.error(error.message);

                res.status(500).json({
                    error: 'Failed to retrieve suppliers'
                });
            }
        });
        // (12) Get products that have never been sold
        app.get('/reports/unsold-products', async (req, res) => {
            try {
                const [result] = await getDB().execute(
                    `SELECT * FROM Products p WHERE NOT EXISTS (
                SELECT 1 FROM Sales s
                 WHERE s.ProductID = p.ProductID
             )`);
                res.status(200).json({
                    success: true,
                    data: result
                });

            } catch (error) {
                console.error(error.message);

                res.status(500).json({
                    error: 'Failed to retrieve unsold products'
                });
            }
        });

        // (13) Get all sales with product information
        app.get('/reports/all-sales', async (req, res) => {
            try {
                const [result] = await getDB().execute(
                    `SELECT
                p.ProductName, s.QuantitySold, s.SaleDate
             FROM Sales s
             INNER JOIN Products p
             ON s.ProductID = p.ProductID`
                );

                res.status(200).json({
                    success: true,
                    data: result
                });

            } catch (error) {
                console.error(error.message);

                res.status(500).json({
                    success: false,
                    error: 'Failed to retrieve sales'
                });
            }
        });

    }

    catch (error) {
        console.error('Error during bootstrap:', error.message);
        throw error;
    }

}
module.exports = bootstrap;

// (14) 
/*
CREATE USER 'store_manager'@'localhost'
IDENTIFIED BY 'StoreManager@123';

GRANT SELECT, INSERT, UPDATE
ON RetailStore.*
TO 'store_manager'@'localhost';

FLUSH PRIVILEGES;*/


// (15)

/*REVOKE UPDATE
ON RetailStore.*
FROM 'store_manager'@'localhost'; */


// (16)

/*GRANT DELETE
ON RetailStore.Sales
TO 'store_manager'@'localhost';*/