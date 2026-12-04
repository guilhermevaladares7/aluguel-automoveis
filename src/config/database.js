const mongoose = require('mongoose');

async function conectarBanco(uri) {
  await mongoose.connect(uri);
  console.log('MongoDB conectado em ' + mongoose.connection.host + '/' + mongoose.connection.name);
}

module.exports = { conectarBanco };
