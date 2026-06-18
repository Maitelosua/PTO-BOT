const express = require('express');
const { google } = require('googleapis');
const app = express();
app.use(express.urlencoded({ extended: true }));

const SHEET_ID = '1cNHcq3v1dmA8_NRGAtmDA8QZS5O0gDJbzhJpnryrcvk';
const SHEET_NAME = 'PTO BALANCE';

async function getPTOData(userName) {
  const auth = new google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });
  const sheets = google.sheets({ version: 'v4', auth });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: SHEET_NAME,
  });
  const rows = response.data.values;
  for (let i = 3; i < rows.length; i++) {
    const rowName = String(rows[i][0] || '').toLowerCase();
    const search = userName.toLowerCase().replace(/\./g, ' ');
    if (rowName.includes(search.split(' ')[0]) || search.includes(rowName.split(' ')[0])) {
      return rows[i];
    }
  }
  return null;
}

app.post('/pto-balance', async (req, res) => {
  const userName = req.body.user_name || '';
  try {
    const emp = await getPTOData(userName);
    let text = '';
    if (emp && emp[0]) {
      const status = emp[6] === 'OK' ? '✅' : '⚠️';
      text = `*PTO Balance — ${emp[0]}*\n• Accrued (Jun): ${emp[2]} days\n• Used: ${emp[3]} days\n• Planned: ${emp[4]} days\n• *Remaining: ${emp[5]} days* ${status}`;
    } else {
      text = `Could not find your user "${userName}". Please contact People Ops.`;
    }
    res.json({ response_type: 'ephemeral', text });
  } catch (err) {
    res.json({ response_type: 'ephemeral', text: 'Error: ' + err.message });
  }
});

app.get('/', (req, res) => res.send('PTO Bot running!'));
app.listen(process.env.PORT || 3000, () => console.log('Server running'));
