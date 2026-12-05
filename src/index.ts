import dotenv from 'dotenv';

dotenv.config();
const app = require('./app').default;

const port = Number(process.env.PORT || '3000');

app.listen(port, () => {
    console.log(`Mailman listening on port ${port}`);
});
