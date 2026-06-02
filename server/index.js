require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

const allowedOrigins = process.env.CLIENT_URL
  ? [process.env.CLIENT_URL, 'http://localhost:5173']
  : ['http://localhost:5173'];

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/groups', require('./routes/groups'));
app.use('/api/groups/:id/expenses', require('./routes/expenses'));
app.use('/api', require('./routes/balances'));
app.use('/api/settlements', require('./routes/settlements'));
app.use('/api/groups/:id/settlements', require('./routes/groupSettlements'));
app.use('/api/groups/:id/activity', require('./routes/activity'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
