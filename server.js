// Servidor Node.js do StreamPlay
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve os arquivos do site (pasta public)
app.use(express.static(path.join(__dirname, 'public')));

// Qualquer rota desconhecida volta pra página principal
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🎬 StreamPlay rodando em http://localhost:${PORT}`);
});
