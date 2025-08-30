const express = require('express');
const cors = require('cors');
const path = require('path');
const roomRoutes = require('./routes/roomRoutes');

const app = express();
app.use(cors());
app.use(express.json());
// app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, './public')));

app.use('/api/rooms', roomRoutes);

module.exports = app;
