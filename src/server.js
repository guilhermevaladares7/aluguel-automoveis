require('dotenv').config({ quiet: true });

const { conectarBanco } = require('./config/database');
const criarApp = require('./app');

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aluguel-automoveis';
const SESSION_SECRET = process.env.SESSION_SECRET || 'segredo-de-desenvolvimento';

async function iniciar() {
  try {
    await conectarBanco(MONGODB_URI);
  } catch (erro) {
    console.error('Não foi possível conectar ao MongoDB: ' + erro.message);
    process.exit(1);
  }

  const app = criarApp({ mongoUrl: MONGODB_URI, sessionSecret: SESSION_SECRET });

  app.listen(PORT, () => {
    console.log('Servidor rodando em http://localhost:' + PORT);
  });
}

iniciar();
