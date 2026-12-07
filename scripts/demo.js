const { spawn } = require('node:child_process');
const path = require('node:path');
const { MongoMemoryServer } = require('mongodb-memory-server');

function rodar(arquivo, env) {
  return spawn(process.execPath, [path.join(__dirname, '..', arquivo)], { stdio: 'inherit', env });
}

async function iniciar() {
  console.log('Ligando o MongoDB em memória (na primeira vez ele baixa o Mongo, pode demorar)...');
  const mongo = await MongoMemoryServer.create();
  const env = { ...process.env, MONGODB_URI: mongo.getUri('aluguel-automoveis') };
  console.log('MongoDB ligado em ' + env.MONGODB_URI);

  const seed = rodar('scripts/seed.js', env);
  seed.on('exit', (codigo) => {
    if (codigo !== 0) {
      console.error('O seed falhou.');
      process.exit(1);
    }
    const servidor = rodar('src/server.js', env);
    servidor.on('exit', async () => {
      await mongo.stop();
      process.exit(0);
    });
  });
}

iniciar().catch((erro) => {
  console.error('Não foi possível ligar o MongoDB em memória:', erro.message);
  process.exit(1);
});
