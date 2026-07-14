#!/usr/bin/env node
/**
 * Automação ADB — Cadastro de 5 usuários fake na tela de Criar Conta
 * Uso: node scripts/auto-register.js
 */

const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ADB = path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk', 'platform-tools', 'adb.exe');
const DUMP_FILE = path.join(os.tmpdir(), 'bb_ui_dump.xml');

// ── Coordenadas mapeadas via uiautomator dump (Pixel_8 1080x2400) ──────────
const C = {
  nome:       { x: 540, y: 659  },
  sobrenome:  { x: 540, y: 843  },
  email:      { x: 540, y: 1027 },
  senha:      { x: 540, y: 1211 },
  confirmar:  { x: 540, y: 1394 },
  proximo:    { x: 505, y: 1585 },
  proximo2:   { x: 505, y: 1850 },
  criarConta: { x: 505, y: 1800 },
  tabPerfil:  { x: 972, y: 2330 },
  linkCriar:  { x: 674, y: 1869 },
};

// ── Usuários fake ─────────────────────────────────────────────────────────────
const BATCH = Date.now().toString().slice(-4); // sufixo único por lote
const USERS = [
  { nome: 'Lucas',    sobrenome: 'Mendes',   email: `lucas.mendes.${BATCH}a@teste.com`,    senha: 'Teste@1234' },
  { nome: 'Julia',    sobrenome: 'Alves',    email: `julia.alves.${BATCH}b@teste.com`,     senha: 'Teste@1234' },
  { nome: 'Rafael',   sobrenome: 'Nunes',    email: `rafael.nunes.${BATCH}c@teste.com`,    senha: 'Teste@1234' },
  { nome: 'Camila',   sobrenome: 'Rocha',    email: `camila.rocha.${BATCH}d@teste.com`,    senha: 'Teste@1234' },
  { nome: 'Thiago',   sobrenome: 'Cardoso',  email: `thiago.cardoso.${BATCH}e@teste.com`,  senha: 'Teste@1234' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function adb(...args) {
  spawnSync(ADB, args, { stdio: 'pipe' });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function tap({ x, y }) {
  adb('shell', 'input', 'tap', String(x), String(y));
}

function type(text) {
  // spawnSync passa o texto como argumento direto — sem interpolação de shell
  // evita duplicação de @ e outros caracteres especiais
  adb('shell', 'input', 'text', text);
}

function clearAndType(text) {
  // Seleciona tudo com CTRL+A e depois digita (substitui)
  adb('shell', 'input', 'keyevent', 'KEYCODE_CTRL_A');
  sleep_sync(100);
  adb('shell', 'input', 'keyevent', 'KEYCODE_DEL');
  sleep_sync(100);
  type(text);
}

function sleep_sync(ms) {
  const start = Date.now();
  while (Date.now() - start < ms) {}
}

async function getDump() {
  adb('shell', 'uiautomator', 'dump');
  await sleep(400);
  spawnSync(ADB, ['pull', '/sdcard/window_dump.xml', DUMP_FILE], { stdio: 'pipe' });
  try { return fs.readFileSync(DUMP_FILE, 'utf8'); } catch { return ''; }
}

function findText(xml, label) {
  const re = new RegExp(`text="${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`);
  const m = xml.match(re);
  if (m) return { x: Math.round((+m[1] + +m[3]) / 2), y: Math.round((+m[2] + +m[4]) / 2) };
  return null;
}

async function tapLabel(xml, ...labels) {
  for (const label of labels) {
    const coord = findText(xml, label);
    if (coord) { tap(coord); return true; }
  }
  return false;
}

// ── Fluxo ─────────────────────────────────────────────────────────────────────
async function goToRegister() {
  process.stdout.write('  → Abrindo tela de cadastro... ');
  let xml = await getDump();
  // Se estiver no login, toca "Criar conta"
  const isLogin = xml.includes('Entrar na conta') || findText(xml, 'Criar conta') !== null;
  if (isLogin && xml.includes('Entrar na conta')) {
    await tapLabel(xml, 'Criar conta');
    await sleep(2000);
    xml = await getDump();
  }
  console.log(xml.includes('Etapa') ? '✓ (cadastro)' : '✓');
}

async function doLogout() {
  process.stdout.write('  → Logout... ');
  // Vai para aba Perfil
  tap(C.tabPerfil);
  await sleep(1500);

  // Scroll para baixo para achar "Sair da conta"
  for (let i = 0; i < 3; i++) {
    const xml = await getDump();
    const sair = findText(xml, 'Sair da conta');
    if (sair) { tap(sair); break; }
    adb('shell', 'input', 'swipe', '540', '1600', '540', '800', '500');
    await sleep(700);
  }

  await sleep(2000);
  // Confirma dialog se houver
  const xml2 = await getDump();
  const ok = findText(xml2, 'Sair') || findText(xml2, 'Sim') || findText(xml2, 'OK');
  if (ok && (xml2.includes('Deseja sair') || xml2.includes('Confirmar'))) tap(ok);
  await sleep(2000);
  console.log('✓');
}

async function fillField(label, coord, value, last = false) {
  process.stdout.write(`     ${label.padEnd(18)} `);
  tap(coord);
  await sleep(1000);
  clearAndType(value);
  await sleep(1000);
  if (last) adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); // fecha teclado
  process.stdout.write('✓\n');
}

async function goNext(step) {
  process.stdout.write(`  → Próximo (etapa ${step})... `);
  await sleep(500);
  const xml = await getDump();
  const btn = findText(xml, 'Próximo');
  if (btn) tap(btn);
  else tap(step === 1 ? C.proximo : C.proximo2);
  await sleep(2000);
  console.log('✓');
}

async function submitForm() {
  process.stdout.write('  → Criar conta... ');
  const xml = await getDump();
  // Na etapa 3 há dois textos "Criar conta" — o título e o botão. Pega o de baixo
  const matches = [...xml.matchAll(/text="Criar conta"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)];
  if (matches.length > 0) {
    const last = matches[matches.length - 1];
    tap({ x: Math.round((+last[1] + +last[3]) / 2), y: Math.round((+last[2] + +last[4]) / 2) });
  } else {
    tap(C.criarConta);
  }
  await sleep(5000);
}

async function verifySuccess(index) {
  const xml = await getDump();
  const ok = !xml.includes('Etapa') && !xml.includes('Criar conta\nEtapa');
  if (ok) {
    console.log(`  ✅ Cadastro ${index + 1}/5 concluído!`);
  } else {
    const errBtn = findText(xml, 'OK') || findText(xml, 'Fechar');
    if (errBtn) tap(errBtn); // fecha toast de erro se houver
    console.log(`  ⚠️  Pode ter ocorrido um erro — verifique o emulador`);
  }
}

async function registerUser(user, index) {
  console.log(`\n${'─'.repeat(54)}`);
  console.log(`  CADASTRO ${index + 1}/5  |  ${user.nome} ${user.sobrenome}`);
  console.log(`${'─'.repeat(54)}`);

  // ── Etapa 1: Conta ────────────────────────────────────────
  console.log('  [Etapa 1 — Conta]');
  await fillField('Nome',            C.nome,      user.nome);
  await fillField('Sobrenome',       C.sobrenome, user.sobrenome);
  await fillField('E-mail',          C.email,     user.email);
  await fillField('Senha',           C.senha,     user.senha);
  await fillField('Confirmar senha', C.confirmar, user.senha, true);
  await goNext(1);

  // ── Etapa 2: Dados (opcional — pula) ─────────────────────
  console.log('  [Etapa 2 — Dados pessoais] pulando...');
  await sleep(500);
  await goNext(2);

  // ── Etapa 3: Perfil (opcional — submete) ─────────────────
  console.log('  [Etapa 3 — Perfil] submetendo...');
  await sleep(500);
  await submitForm();

  await verifySuccess(index);
}

// ── Main ──────────────────────────────────────────────────────────────────────
(async () => {
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║   Brain Builder — Automação de Cadastros (5 usuários)  ║');
  console.log('╚══════════════════════════════════════════════════════╝\n');

  for (let i = 0; i < USERS.length; i++) {
    if (i > 0) {
      await doLogout();
    }
    await goToRegister();
    await registerUser(USERS[i], i);
    await sleep(1000);
  }

  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║   ✅  5 cadastros finalizados!                        ║');
  console.log('╚══════════════════════════════════════════════════════╝\n');
  console.log('Usuários criados:');
  USERS.forEach((u, i) => console.log(`  ${i + 1}. ${u.nome} ${u.sobrenome} <${u.email}>`));
  console.log('');
})();
