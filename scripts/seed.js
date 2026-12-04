require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const { Usuario, Cliente, Agente, Automovel, Pedido, ContratoCredito } = require('../src/models');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aluguel-automoveis';
const SENHA_PADRAO = '123456';

function diasAPartirDeHoje(dias) {
  const agora = new Date();
  return new Date(Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate() + dias));
}

async function criarUsuario(Modelo, dados) {
  const usuario = new Modelo(dados);
  await usuario.definirSenha(SENHA_PADRAO);
  await usuario.save();
  return usuario;
}

async function popular() {
  await mongoose.connect(MONGODB_URI);
  console.log('Conectado a ' + MONGODB_URI);

  await ContratoCredito.deleteMany({});
  await Pedido.deleteMany({});
  await Automovel.deleteMany({});
  await Usuario.deleteMany({});
  await Usuario.syncIndexes();
  await Automovel.syncIndexes();
  await Pedido.syncIndexes();
  await ContratoCredito.syncIndexes();

  const ana = await criarUsuario(Cliente, {
    nome: 'Ana Souza',
    email: 'ana@email.com',
    cpf: '111.222.333-44',
    rg: 'MG-12.345.678',
    profissao: 'Analista de sistemas',
    endereco: { logradouro: 'Rua Dom José Gaspar, 500', bairro: 'Coração Eucarístico', cidade: 'Belo Horizonte', uf: 'MG', cep: '30535-901' },
    empregos: [
      { entidade: 'TechMinas Ltda', rendimento: 6500 },
      { entidade: 'Freelance', rendimento: 1500 }
    ]
  });

  const bruno = await criarUsuario(Cliente, {
    nome: 'Bruno Lima',
    email: 'bruno@email.com',
    cpf: '222.333.444-55',
    rg: 'MG-23.456.789',
    profissao: 'Professor',
    endereco: { logradouro: 'Av. Amazonas, 1200', bairro: 'Centro', cidade: 'Belo Horizonte', uf: 'MG', cep: '30180-001' },
    empregos: [
      { entidade: 'Escola Estadual Central', rendimento: 4200 }
    ]
  });

  const carla = await criarUsuario(Cliente, {
    nome: 'Carla Mendes',
    email: 'carla@email.com',
    cpf: '333.444.555-66',
    rg: 'MG-34.567.890',
    profissao: 'Enfermeira',
    endereco: { logradouro: 'Rua Raul Soares, 80', bairro: 'Centro', cidade: 'Caratinga', uf: 'MG', cep: '35300-000' },
    empregos: [
      { entidade: 'Hospital Regional', rendimento: 1800 },
      { entidade: 'Clínica Vida', rendimento: 900 },
      { entidade: 'Plantões avulsos', rendimento: 600 }
    ]
  });

  const locadora = await criarUsuario(Agente, {
    nome: 'Locadora Rápida S.A.',
    email: 'locadora@email.com',
    cnpj: '11.222.333/0001-44',
    tipo: 'EMPRESA',
    endereco: { logradouro: 'Av. do Contorno, 3000', bairro: 'Santa Efigênia', cidade: 'Belo Horizonte', uf: 'MG', cep: '30110-017' }
  });

  const banco = await criarUsuario(Agente, {
    nome: 'Banco Horizonte',
    email: 'banco@email.com',
    cnpj: '55.666.777/0001-88',
    tipo: 'BANCO',
    endereco: { logradouro: 'Av. Afonso Pena, 1500', bairro: 'Centro', cidade: 'Belo Horizonte', uf: 'MG', cep: '30130-005' }
  });

  const onix = await Automovel.create({ matricula: 'MAT-0001', placa: 'QWE1A23', marca: 'Chevrolet', modelo: 'Onix', ano: 2024, proprietario: locadora._id });
  const hb20 = await Automovel.create({ matricula: 'MAT-0002', placa: 'RTY2B34', marca: 'Hyundai', modelo: 'HB20', ano: 2023, proprietario: locadora._id });
  const corolla = await Automovel.create({ matricula: 'MAT-0003', placa: 'UIO3C45', marca: 'Toyota', modelo: 'Corolla', ano: 2025, proprietario: banco._id });
  const kwid = await Automovel.create({ matricula: 'MAT-0004', placa: 'PAS4567', marca: 'Renault', modelo: 'Kwid', ano: 2021, proprietario: ana._id });

  await Pedido.create({
    cliente: ana._id,
    automovel: onix._id,
    dataInicio: diasAPartirDeHoje(5),
    dataFim: diasAPartirDeHoje(12)
  });

  await Pedido.create({
    cliente: bruno._id,
    automovel: hb20._id,
    dataInicio: diasAPartirDeHoje(3),
    dataFim: diasAPartirDeHoje(10),
    status: 'APROVADO',
    agente: locadora._id,
    avaliacao: { agente: locadora._id, data: new Date(), parecer: 'APROVADO', observacao: 'Renda compatível com o valor do aluguel.' }
  });

  await Pedido.create({
    cliente: carla._id,
    automovel: corolla._id,
    dataInicio: diasAPartirDeHoje(7),
    dataFim: diasAPartirDeHoje(37),
    status: 'REPROVADO',
    agente: banco._id,
    avaliacao: { agente: banco._id, data: new Date(), parecer: 'REPROVADO', observacao: 'Renda insuficiente para um aluguel de 30 dias deste modelo.' }
  });

  await Pedido.create({
    cliente: ana._id,
    automovel: hb20._id,
    dataInicio: diasAPartirDeHoje(20),
    dataFim: diasAPartirDeHoje(25),
    status: 'CANCELADO'
  });

  const pedidoEmExecucao = await Pedido.create({
    cliente: bruno._id,
    automovel: corolla._id,
    dataInicio: diasAPartirDeHoje(40),
    dataFim: diasAPartirDeHoje(70),
    status: 'CONTRATO_EM_EXECUCAO',
    agente: banco._id,
    avaliacao: { agente: banco._id, data: new Date(), parecer: 'APROVADO', observacao: 'Aprovado com financiamento pelo banco.' }
  });

  await ContratoCredito.create({
    pedido: pedidoEmExecucao._id,
    banco: banco._id,
    valorFinanciado: 4500,
    prazoMeses: 10
  });

  console.log('Banco populado com sucesso!');
  console.log('Usuários de teste (senha ' + SENHA_PADRAO + '):');
  console.log('  Clientes: ana@email.com, bruno@email.com, carla@email.com');
  console.log('  Agente empresa: locadora@email.com');
  console.log('  Agente banco: banco@email.com');
  console.log('Automóveis: ' + [onix, hb20, corolla, kwid].map((a) => a.descricao()).join(', '));

  await mongoose.disconnect();
}

popular().catch(async (erro) => {
  console.error('Erro ao popular o banco: ' + erro.message);
  await mongoose.disconnect();
  process.exit(1);
});
