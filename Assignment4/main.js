const express = require('express');
const bootstrap = require('./bootstrap');
const app = express();
const port = 3000;

app.use(express.json());

async function main() {
    try {
        await bootstrap(app);
        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });

    } catch (error) {
        console.error(error.message);
    }
}

main();