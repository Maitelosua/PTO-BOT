const express = require('express');
const { google } = require('googleapis');
const app = express();
app.use(express.urlencoded({ extended: true }));

const SHEET_ID = '1W45BAmiqMWsTTui5XUxHdROrootIsvex';

app.post('/pto-balance', async (req, res) => {
  const userName = (req.body.user_name || '').toLowerCase().replace(/\./g, ' ');
  
  res.json({
    response_type: 'ephemeral',
    text: 'Buscando tu balance... ⏳'
  });
});

app.get('/', (req, res) => res.send('PTO Bot running!'));

app.listen(3000, () => console.log('Server running on port 3000'));
