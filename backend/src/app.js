const dotenv = require('dotenv');
dotenv.config();

const express = require('express');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
	res.json({ message: 'E-commerce API is running' });
});



module.exports = app;
