import { initializeApp, getApps } from 'firebase/app';
import {
  getDatabase,
  ref,
  get,
  set,
  push,
  remove,
  onValue,
  onChildAdded,
  onDisconnect,
  runTransaction,
} from 'firebase/database';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAKRJTrWDFcjZXcwuOx0I5E3kh7ZxkLcGY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'bancomobli.firebaseapp.com',
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL ||
    'https://bancomobli-default-rtdb.firebaseio.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'bancomobli',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'bancomobli.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '475630541710',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:475630541710:web:5a88a9ced63a4d7975e2df',
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const rtdb = getDatabase(app);

const DEFAULT_CARDS = [
  {
    id: 1,
    name: 'CAVEIRA CARD',
    emoji: '💀',
    price: 1250000,
    description: 'Manda um jogador para a cadeia por 2 rodadas: enquanto preso, ele NÃO recebe pagamentos.',
    effect: 'caveira',
    maxUses: 1,
    ownerId: null,
    usesUsed: 0,
    image: 'caveira-card.png',
  },
  {
    id: 2,
    name: 'PATRIA EXPRESS',
    emoji: '🏛️',
    price: 450000,
    description: 'Use para pagar o imposto (Férias) por você: digita o valor e o Banco paga no seu lugar. Uso 3 vezes no jogo.',
    effect: 'patria',
    maxUses: 3,
    ownerId: null,
    usesUsed: 0,
    image: 'patria-express.png',
  },
  {
    id: 3,
    name: 'ADVENTURE CARD',
    emoji: '🚀',
    price: 1450000,
    description: 'Pague alguém sem descontar do seu saldo: o Banco paga a pessoa escolhida por você. Uso 2 vezes no jogo.',
    effect: 'adventure',
    maxUses: 2,
    ownerId: null,
    usesUsed: 0,
    image: 'adventure-card.png',
  },
  {
    id: 4,
    name: 'BIQUINI EXPRESS',
    emoji: '🩱',
    price: 1000000,
    description: 'Passivo: você recebe +50% em todo dinheiro que o Banco do Governo pagar para você.',
    effect: 'biquini',
    maxUses: 0,
    ownerId: null,
    usesUsed: 0,
    image: 'biquini-express.png',
  },
  {
    id: 5,
    name: 'KING JAMES',
    emoji: '👑',
    price: 1250000,
    description: 'Passivo: você recebe +25% em TODOS os Pix que chegar para você (o Banco paga o extra).',
    effect: 'king',
    maxUses: 0,
    ownerId: null,
    usesUsed: 0,
    image: 'king-james.png',
  },
  {
    id: 6,
    name: 'SNOPY CARD',
    emoji: '🐶',
    price: 2250000,
    description: 'Sai do vermelho e fica limpo: zera o seu saldo uma vez no jogo (o Banco absorve a dívida).',
    effect: 'snopy',
    maxUses: 1,
    ownerId: null,
    usesUsed: 0,
    image: 'snopy.png',
  },
  {
    id: 7,
    name: 'TIGRINHO EXPRESS',
    emoji: '🎠',
    price: 1500000,
    description: 'Ganha o dobro quando recebe as parcelas da Férias (o seu recebimento é dobrado).',
    effect: 'tigrinho',
    maxUses: 0,
    ownerId: null,
    usesUsed: 0,
    image: 'tigrinho-express.png',
  },
  {
    id: 8,
    name: 'FUGA EXPRESS',
    emoji: '🏃',
    price: 350000,
    description: 'Liberte-se da cadeia: acabe a pena imediatamente. Uso único no jogo.',
    effect: 'fugir',
    maxUses: 1,
    ownerId: null,
    usesUsed: 0,
    image: 'fugue-express.png',
  },
  {
    id: 9,
    name: 'CASCUDO EXPRESS',
    emoji: '🐚',
    price: 750000,
    description: 'Use para pagar alguém: você paga 40% a menos e a pessoa recebe o valor integral. Uso 2 vezes no jogo.',
    effect: 'cassudo',
    maxUses: 2,
    ownerId: null,
    usesUsed: 0,
    image: 'cassudo-express.png',
  },
  {
    id: 10,
    name: 'ADVENTURE EXPRESS',
    emoji: '🚀',
    price: 950000,
    description: 'Use para pagar alguém: o cartão paga 60% do valor que você estiver devendo e a pessoa recebe o valor integral. Uso 2 vezes no jogo.',
    effect: 'adventurex',
    maxUses: 2,
    ownerId: null,
    usesUsed: 0,
    image: 'adventure-express.png',
  },
  {
    id: 11,
    name: 'THE DEEP CARD',
    emoji: '🎰',
    price: 100000,
    description: 'Use para pagar o imposto (Férias): você paga 25% a menos para o Governo. Uso 3 vezes no jogo.',
    effect: 'deep',
    maxUses: 3,
    ownerId: null,
    usesUsed: 0,
    image: 'deep-card.png',
  },
  {
    id: 12,
    name: 'KING CURRY CARD',
    emoji: '👑',
    price: 4000000,
    description: 'Passivo: você ganha +10% de TODAS as transferências do jogo (o Banco paga o extra).',
    effect: 'curry',
    maxUses: 0,
    ownerId: null,
    usesUsed: 0,
    image: 'curry-card.png',
  },
];

const DEFAULT_COMPANIES = [
  {
    id: 1,
    name: 'Companhia de Força e Luz',
    emoji: '⚡',
    description: 'Distribuição de energia elétrica para toda a cidade.',
    baseSharePrice: 100000,
    sharePrice: 100000,
    baseYield: 5000,
    marketYield: 5000,
    ownerYield: 5000,
    companyPrice: 1000000,
    ownerId: null,
    vaultBalance: 0,
    embezzledTotal: 0,
    skimmedTotal: 0,
    roundPurchases: 0,
    roundBuyers: {},
    trend: 'stable',
    reports: {},
    investigation: null,
  },
  {
    id: 2,
    name: 'Créditos de Carbono',
    emoji: '🌱',
    description: 'Mercado verde de compensação ambiental e sustentabilidade.',
    baseSharePrice: 80000,
    sharePrice: 80000,
    baseYield: 4000,
    marketYield: 4000,
    ownerYield: 4000,
    companyPrice: 800000,
    ownerId: null,
    vaultBalance: 0,
    embezzledTotal: 0,
    skimmedTotal: 0,
    roundPurchases: 0,
    roundBuyers: {},
    trend: 'stable',
    reports: {},
    investigation: null,
  },
  {
    id: 3,
    name: 'Companhia Petrolífera',
    emoji: '🛢️',
    description: 'Exploração, refino e venda de petróleo e derivados.',
    baseSharePrice: 150000,
    sharePrice: 150000,
    baseYield: 7000,
    marketYield: 7000,
    ownerYield: 7000,
    companyPrice: 1500000,
    ownerId: null,
    vaultBalance: 0,
    embezzledTotal: 0,
    skimmedTotal: 0,
    roundPurchases: 0,
    roundBuyers: {},
    trend: 'stable',
    reports: {},
    investigation: null,
  },
  {
    id: 4,
    name: 'Companhia de Água e Saneamento',
    emoji: '💧',
    description: 'Abastecimento de água tratada e saneamento básico.',
    baseSharePrice: 100000,
    sharePrice: 100000,
    baseYield: 5000,
    marketYield: 5000,
    ownerYield: 5000,
    companyPrice: 1000000,
    ownerId: null,
    vaultBalance: 0,
    embezzledTotal: 0,
    skimmedTotal: 0,
    roundPurchases: 0,
    roundBuyers: {},
    trend: 'stable',
    reports: {},
    investigation: null,
  },
  {
    id: 5,
    name: 'Pontocom',
    emoji: '💻',
    description: 'Tecnologia, internet e serviços digitais de alto crescimento.',
    baseSharePrice: 120000,
    sharePrice: 120000,
    baseYield: 6000,
    marketYield: 6000,
    ownerYield: 6000,
    companyPrice: 1200000,
    ownerId: null,
    vaultBalance: 0,
    embezzledTotal: 0,
    skimmedTotal: 0,
    roundPurchases: 0,
    roundBuyers: {},
    trend: 'stable',
    reports: {},
    investigation: null,
  },
  {
    id: 6,
    name: 'Companhia de Mineração',
    emoji: '⛏️',
    description: 'Extração de minérios estratégicos e metais preciosos.',
    baseSharePrice: 140000,
    sharePrice: 140000,
    baseYield: 7000,
    marketYield: 7000,
    ownerYield: 7000,
    companyPrice: 1400000,
    ownerId: null,
    vaultBalance: 0,
    embezzledTotal: 0,
    skimmedTotal: 0,
    roundPurchases: 0,
    roundBuyers: {},
    trend: 'stable',
    reports: {},
    investigation: null,
  },
];

function round1000(val) {
  return Math.max(1000, Math.round(Number(val) / 1000) * 1000);
}

function createInitialGame() {
  const now = new Date().toISOString();
  const special_cards = {};
  for (const c of DEFAULT_CARDS) {
    special_cards[String(c.id)] = { ...c };
  }
  const companies = {};
  for (const comp of DEFAULT_COMPANIES) {
    companies[String(comp.id)] = { ...comp, roundBuyers: {}, reports: {} };
  }
  return {
    state: { id: 1, round: 0, isStarted: 0, feriasTax: 50000 },
    nextIds: { user: 4, tx: 1, loan: 1, prop: 1, cardReq: 1, compReq: 1 },
    users: {
      '1': { id: 1, username: 'admin', password: '1234', role: 'admin', balance: 0, isBankrupt: 0, jailedRounds: 0, createdAt: now },
      '2': { id: 2, username: 'Banco', password: 'sistema', role: 'system', balance: 999999999, isBankrupt: 0, jailedRounds: 0, createdAt: now },
      '3': { id: 3, username: 'Férias', password: 'sistema', role: 'system', balance: 0, isBankrupt: 0, jailedRounds: 0, createdAt: now },
    },
    transactions: {},
    loans: {},
    properties: {},
    special_cards,
    card_use_requests: {},
    companies,
    investments: {},
    company_requests: {},
    version: 1,
    resetSeq: 0,
  };
}

function normalizeGame(raw) {
  if (!raw || !raw.state) return createInitialGame();
  const g = {
    state: raw.state || { id: 1, round: 0, isStarted: 0, feriasTax: 50000 },
    nextIds: { user: 4, tx: 1, loan: 1, prop: 1, cardReq: 1, compReq: 1, ...(raw.nextIds || {}) },
    users: raw.users ? { ...raw.users } : {},
    transactions: raw.transactions ? { ...raw.transactions } : {},
    loans: raw.loans ? { ...raw.loans } : {},
    properties: raw.properties ? { ...raw.properties } : {},
    special_cards: raw.special_cards ? { ...raw.special_cards } : {},
    card_use_requests: raw.card_use_requests ? { ...raw.card_use_requests } : {},
    companies: raw.companies ? { ...raw.companies } : {},
    investments: raw.investments ? { ...raw.investments } : {},
    company_requests: raw.company_requests ? { ...raw.company_requests } : {},
    version: Number(raw.version || 1),
    resetSeq: Number(raw.resetSeq || 0),
  };

  // Garante usuários padrão
  const userList = Object.values(g.users).filter(Boolean);
  if (!userList.some((u) => u.role === 'admin')) {
    g.users['1'] = { id: 1, username: 'admin', password: '1234', role: 'admin', balance: 0, isBankrupt: 0, jailedRounds: 0, createdAt: new Date().toISOString() };
  }
  if (!userList.some((u) => u.username === 'Banco')) {
    g.users['2'] = { id: 2, username: 'Banco', password: 'sistema', role: 'system', balance: 999999999, isBankrupt: 0, jailedRounds: 0, createdAt: new Date().toISOString() };
  }
  if (!userList.some((u) => u.username === 'Férias')) {
    g.users['3'] = { id: 3, username: 'Férias', password: 'sistema', role: 'system', balance: 0, isBankrupt: 0, jailedRounds: 0, createdAt: new Date().toISOString() };
  }

  // Garante todos os 12 cartões especiais
  const existingEffects = new Set(Object.values(g.special_cards).filter(Boolean).map((c) => c.effect));
  for (const def of DEFAULT_CARDS) {
    if (!existingEffects.has(def.effect)) {
      g.special_cards[String(def.id)] = { ...def };
    }
  }

  // Garante todas as 6 companhias de investimento
  for (const def of DEFAULT_COMPANIES) {
    if (!g.companies[String(def.id)]) {
      g.companies[String(def.id)] = { ...def, roundBuyers: {}, reports: {} };
    } else {
      const c = g.companies[String(def.id)];
      if (!c.roundBuyers) c.roundBuyers = {};
      if (!c.reports) c.reports = {};
      if (c.ownerYield === undefined) c.ownerYield = c.marketYield;
      if (c.skimmedTotal === undefined) c.skimmedTotal = 0;
    }
  }
  return g;
}

const gameRef = ref(rtdb, 'game');
let initPromise = null;

async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      const snap = await get(gameRef);
      if (!snap.exists() || !snap.val()?.state) {
        await set(gameRef, createInitialGame());
      }
    })();
  }
  return initPromise;
}

async function readGame() {
  await ensureInitialized();
  const snap = await get(gameRef);
  return normalizeGame(snap.val());
}

function listOf(mapObj) {
  return Object.values(mapObj || {}).filter(Boolean);
}

function findUser(g, id) {
  if (id === null || id === undefined) return null;
  return g.users[String(id)] || listOf(g.users).find((u) => Number(u.id) === Number(id)) || null;
}

function findByUsername(g, username) {
  return listOf(g.users).find((u) => u.username === username) || null;
}

function addTransaction(g, senderId, receiverId, amount) {
  const id = g.nextIds.tx++;
  g.transactions[String(id)] = {
    id,
    senderId: senderId ?? null,
    receiverId: receiverId ?? null,
    amount,
    timestamp: new Date().toISOString(),
    status: 'completed',
  };
  return id;
}

function checkBankruptcy(user) {
  if (user && user.role === 'player' && Number(user.balance) <= -1500000) {
    user.isBankrupt = 1;
    return true;
  }
  return false;
}

async function pushUserEvent(userId, event, data) {
  if (userId === null || userId === undefined) return;
  try {
    await push(ref(rtdb, `events/${String(userId)}`), {
      event,
      data: data ?? null,
      ts: Date.now(),
    });
  } catch (e) {
    console.warn('Erro ao enviar evento Firebase:', e);
  }
}

function applyCardEffect(g, user, card, receiverId, amount, pendingEvents) {
  const banco = findByUsername(g, 'Banco');
  const ferias = findByUsername(g, 'Férias');

  if (card.effect === 'patria') {
    if (!amount || amount <= 0) return 'Informe o valor do imposto (Férias) a ser isentado.';
    if (amount % 1000 !== 0) return 'O valor deve ser múltiplo de 1.000.';
    if (!banco || !ferias) return 'Banco ou Férias não encontrado.';
    banco.balance -= amount;
    ferias.balance += amount;
    addTransaction(g, banco.id, ferias.id, amount);
    pendingEvents.push({
      userId: user.id,
      event: 'pix_success',
      data: { amount: 0, newBalance: user.balance, to: 'Imposto (Férias) - isenção PATRIA EXPRESS' },
    });
    return null;
  }

  if (card.effect === 'deep') {
    if (!amount || amount <= 0) return 'Informe o valor do imposto (Férias) a ser pago.';
    if (amount % 1000 !== 0) return 'O valor deve ser múltiplo de 1.000.';
    if (!banco || !ferias) return 'Banco ou Férias não encontrado.';
    const playerPays = amount - Math.floor((amount * 0.25) / 1000) * 1000;
    if (user.balance < playerPays) {
      return `Saldo insuficiente. Você precisa de M$ ${playerPays.toLocaleString('pt-BR')} (25% a menos de M$ ${amount.toLocaleString('pt-BR')}).`;
    }
    user.balance -= playerPays;
    if (amount - playerPays > 0) banco.balance -= amount - playerPays;
    ferias.balance += amount;
    addTransaction(g, user.id, ferias.id, amount);
    pendingEvents.push({
      userId: user.id,
      event: 'pix_success',
      data: { amount: playerPays, newBalance: user.balance, to: 'Imposto (Férias) - THE DEEP CARD' },
    });
    return null;
  }

  if (card.effect === 'snopy') {
    if (user.balance >= 0) return 'A pessoa já está com saldo positivo.';
    const owed = -user.balance;
    user.balance = 0;
    if (banco) banco.balance -= owed;
    pendingEvents.push({
      userId: user.id,
      event: 'pix_received',
      data: { from: 'SNOPY CARD (saí do vermelho)', amount: owed, newBalance: user.balance },
    });
    return null;
  }

  if (card.effect === 'adventure') {
    if (!receiverId || !amount || amount <= 0) return 'Dados do pagamento inválidos.';
    const receiver = findUser(g, receiverId);
    if (!receiver || receiver.role !== 'player' || Number(receiver.id) === Number(user.id)) return 'Destinatário inválido.';
    if (receiver.isBankrupt) return 'Esse jogador já faliu e está fora do jogo.';
    if (Number(receiver.jailedRounds) > 0) return `O jogador ${receiver.username} está preso na cadeia e não pode receber pagamentos.`;
    if (banco) banco.balance -= amount;
    receiver.balance += amount;
    addTransaction(g, banco?.id, receiver.id, amount);
    pendingEvents.push({
      userId: receiver.id,
      event: 'pix_received',
      data: { from: `ADVENTURE CARD (${user.username})`, amount, newBalance: receiver.balance },
    });
    return null;
  }

  if (card.effect === 'caveira') {
    if (!receiverId) return 'Escolha quem vai para a cadeia.';
    const receiver = findUser(g, receiverId);
    if (!receiver || receiver.role !== 'player' || Number(receiver.id) === Number(user.id)) return 'Destinatário inválido.';
    if (receiver.isBankrupt) return 'Esse jogador já faliu e está fora do jogo.';
    if (Number(receiver.jailedRounds) > 0) return 'Esse jogador já está preso na cadeia.';
    receiver.jailedRounds = 2;
    pendingEvents.push({
      userId: receiver.id,
      event: 'jail_sent',
      data: { rounds: 2, by: user.username },
    });
    return null;
  }

  if (card.effect === 'fugir') {
    if (Number(user.jailedRounds) <= 0) return 'Você não está preso na cadeia.';
    user.jailedRounds = 0;
    pendingEvents.push({ userId: user.id, event: 'jail_released', data: null });
    return null;
  }

  if (card.effect === 'cassudo') {
    if (!receiverId || !amount || amount <= 0) return 'Escolha a pessoa e o valor a pagar.';
    if (amount % 1000 !== 0) return 'O valor deve ser múltiplo de 1.000.';
    const receiver = findUser(g, receiverId);
    if (!receiver || receiver.role !== 'player' || Number(receiver.id) === Number(user.id)) return 'Destinatário inválido.';
    if (receiver.isBankrupt) return 'Esse jogador já faliu e está fora do jogo.';
    if (Number(receiver.jailedRounds) > 0) return `O jogador ${receiver.username} está preso na cadeia e não pode receber pagamentos.`;
    const discount = Math.floor((amount * 0.4) / 1000) * 1000;
    const payerPays = amount - discount;
    if (user.balance < payerPays) {
      return `Saldo insuficiente. Você precisa de M$ ${payerPays.toLocaleString('pt-BR')} (40% a menos de M$ ${amount.toLocaleString('pt-BR')}).`;
    }
    user.balance -= payerPays;
    receiver.balance += amount;
    if (discount > 0 && banco) banco.balance -= discount;
    addTransaction(g, user.id, receiver.id, amount);
    pendingEvents.push({
      userId: receiver.id,
      event: 'pix_received',
      data: { from: `CASCUDO EXPRESS (${user.username})`, amount, newBalance: receiver.balance },
    });
    pendingEvents.push({
      userId: user.id,
      event: 'pix_success',
      data: { amount: payerPays, newBalance: user.balance, to: receiver.username },
    });
    return null;
  }

  if (card.effect === 'adventurex') {
    if (!receiverId || !amount || amount <= 0) return 'Escolha a pessoa e o valor a pagar.';
    if (amount % 1000 !== 0) return 'O valor deve ser múltiplo de 1.000.';
    const receiver = findUser(g, receiverId);
    if (!receiver || receiver.role !== 'player' || Number(receiver.id) === Number(user.id)) return 'Destinatário inválido.';
    if (receiver.isBankrupt) return 'Esse jogador já faliu e está fora do jogo.';
    if (Number(receiver.jailedRounds) > 0) return `O jogador ${receiver.username} está preso na cadeia e não pode receber pagamentos.`;
    const cardPays = Math.ceil((amount * 0.6) / 1000) * 1000;
    const payerPays = amount - cardPays;
    if (user.balance < payerPays) {
      return `Saldo insuficiente. Você precisa de M$ ${payerPays.toLocaleString('pt-BR')} (o cartão paga 60% de M$ ${amount.toLocaleString('pt-BR')}).`;
    }
    user.balance -= payerPays;
    receiver.balance += amount;
    if (cardPays > 0 && banco) banco.balance -= cardPays;
    addTransaction(g, user.id, receiver.id, amount);
    pendingEvents.push({
      userId: receiver.id,
      event: 'pix_received',
      data: { from: `ADVENTURE EXPRESS (${user.username})`, amount, newBalance: receiver.balance },
    });
    pendingEvents.push({
      userId: user.id,
      event: 'pix_success',
      data: { amount: payerPays, newBalance: user.balance, to: receiver.username },
    });
    return null;
  }

  return 'Este cartão é passivo e não precisa ser usado.';
}

async function mutateGame(mutator) {
  await ensureInitialized();
  let errorMsg = null;
  let localResult = null;
  let pendingEvents = [];

  await runTransaction(gameRef, (current) => {
    errorMsg = null;
    localResult = null;
    pendingEvents = [];
    const g = normalizeGame(current);
    const err = mutator(g, {
      setLocalResult: (r) => {
        localResult = r;
      },
      pushEvent: (userId, event, data) => {
        pendingEvents.push({ userId, event, data });
      },
    });
    if (err) {
      errorMsg = err;
      return; // aborta transação sem gravar
    }
    g.version = (g.version || 0) + 1;
    return g;
  });

  if (!errorMsg && pendingEvents.length) {
    await Promise.all(pendingEvents.map((e) => pushUserEvent(e.userId, e.event, e.data)));
  }
  return { error: errorMsg, localResult };
}

function makeResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return data;
    },
  };
}

// --- DROP-IN REPLACEMENT PARA fetch(`${API_URL}/api/...`) ---
export async function apiFetch(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const [pathname, queryString] = path.split('?');
  const params = new URLSearchParams(queryString || '');

  if (pathname === '/api/login' && method === 'POST') {
    const g = await readGame();
    const row = listOf(g.users).find(
      (u) => u.username === body.username && String(u.password) === String(body.password)
    );
    if (!row) return makeResponse({ error: 'Credenciais inválidas' }, 401);
    if (row.isBankrupt) return makeResponse({ error: 'Você faliu e está fora do jogo!' }, 403);
    return makeResponse(row, 200);
  }

  if (pathname === '/api/game_state') {
    const g = await readGame();
    const users = listOf(g.users)
      .filter((u) => u.role === 'player' || u.role === 'system')
      .map(({ id, username, role, balance, isBankrupt, jailedRounds }) => ({
        id,
        username,
        role,
        balance,
        isBankrupt: isBankrupt || 0,
        jailedRounds: jailedRounds || 0,
      }));
    return makeResponse({ state: g.state, users }, 200);
  }

  if (pathname === '/api/users' && method === 'POST') {
    const { username, password, initialBalance } = body;
    const { error } = await mutateGame((g) => {
      if (!username || !password) return 'Preencha usuário e senha.';
      if (findByUsername(g, username)) return 'Já existe um usuário com esse nome.';
      const id = g.nextIds.user++;
      g.users[String(id)] = {
        id,
        username,
        password: String(password),
        role: 'player',
        balance: Number(initialBalance) || 0,
        isBankrupt: 0,
        jailedRounds: 0,
        createdAt: new Date().toISOString(),
      };
      return null;
    });
    if (error) return makeResponse({ error }, 400);
    return makeResponse({ success: true }, 201);
  }

  if (pathname === '/api/history') {
    const g = await readGame();
    const rows = listOf(g.transactions)
      .map((t) => ({
        id: t.id,
        amount: t.amount,
        timestamp: t.timestamp,
        status: t.status || 'completed',
        sender: findUser(g, t.senderId)?.username || null,
        receiver: findUser(g, t.receiverId)?.username || null,
      }))
      .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)))
      .slice(0, 200);
    return makeResponse(rows, 200);
  }

  if (pathname.startsWith('/api/history/')) {
    const userId = Number(pathname.split('/').pop());
    const g = await readGame();
    const rows = listOf(g.transactions)
      .filter((t) => Number(t.senderId) === userId || Number(t.receiverId) === userId)
      .map((t) => ({
        id: t.id,
        amount: t.amount,
        timestamp: t.timestamp,
        status: t.status || 'completed',
        sender: findUser(g, t.senderId)?.username || null,
        receiver: findUser(g, t.receiverId)?.username || null,
      }))
      .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
    return makeResponse(rows, 200);
  }

  if (pathname === '/api/loans') {
    const g = await readGame();
    const rows = listOf(g.loans).map((l) => ({
      ...l,
      username: findUser(g, l.userId)?.username || 'Desconhecido',
    }));
    return makeResponse(rows, 200);
  }

  if (pathname.startsWith('/api/loans/')) {
    const userId = Number(pathname.split('/').pop());
    const g = await readGame();
    const rows = listOf(g.loans).filter((l) => Number(l.userId) === userId);
    return makeResponse(rows, 200);
  }

  if (pathname === '/api/market') {
    const role = params.get('role');
    const g = await readGame();
    const allowed = role === 'admin' ? ['pending_admin', 'active', 'pending_bank'] : ['active'];
    const rows = listOf(g.properties)
      .filter((p) => allowed.includes(p.status) && findUser(g, p.sellerId))
      .map((p) => ({
        ...p,
        sellerName: findUser(g, p.sellerId)?.username || 'Desconhecido',
      }))
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return makeResponse(rows, 200);
  }

  if (pathname.startsWith('/api/market/mine/')) {
    const userId = Number(pathname.split('/').pop());
    const g = await readGame();
    const rows = listOf(g.properties)
      .filter((p) => Number(p.sellerId) === userId && p.status !== 'sold' && p.status !== 'canceled')
      .map((p) => ({
        ...p,
        sellerName: findUser(g, p.sellerId)?.username || 'Desconhecido',
      }))
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return makeResponse(rows, 200);
  }

  if (pathname === '/api/market/history') {
    const g = await readGame();
    const rows = listOf(g.properties)
      .filter((p) => p.status === 'sold' && p.soldAt)
      .map((p) => ({
        id: p.id,
        description: p.description,
        numHouses: p.numHouses,
        askingPrice: p.askingPrice,
        bankOffer: p.bankOffer,
        soldPrice: p.soldPrice,
        soldAt: p.soldAt,
        sellerName: findUser(g, p.sellerId)?.username || 'Jogador removido',
        buyerName: findUser(g, p.buyerId)?.username || 'Banco',
      }))
      .sort((a, b) => String(b.soldAt).localeCompare(String(a.soldAt)));
    return makeResponse(rows, 200);
  }

  if (pathname === '/api/special_cards') {
    const g = await readGame();
    const rows = listOf(g.special_cards)
      .map((c) => ({
        ...c,
        ownerName: c.ownerId ? findUser(g, c.ownerId)?.username || null : null,
      }))
      .sort((a, b) => Number(a.price) - Number(b.price));
    return makeResponse(rows, 200);
  }

  if (pathname === '/api/card_use_requests') {
    const userIdParam = params.get('userId');
    const g = await readGame();
    const rows = listOf(g.card_use_requests)
      .filter((r) => r.status === 'pending' && (!userIdParam || Number(r.userId) === Number(userIdParam)))
      .map((r) => {
        const card = g.special_cards[String(r.cardId)] || {};
        return {
          ...r,
          cardName: card.name,
          emoji: card.emoji,
          image: card.image,
          username: findUser(g, r.userId)?.username || 'Desconhecido',
          receiverName: r.receiverId ? findUser(g, r.receiverId)?.username || null : null,
        };
      })
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return makeResponse(rows, 200);
  }

  if (pathname === '/api/investments') {
    const g = await readGame();
    const currentRound = Number(g.state?.round || 0);
    const allPositions = listOf(g.investments).filter((p) => Number(p.shares) > 0);
    const companies = listOf(g.companies)
      .sort((a, b) => Number(a.id) - Number(b.id))
      .map((c) => {
        const investors = allPositions
          .filter((p) => Number(p.companyId) === Number(c.id))
          .map((p) => {
            const u = findUser(g, p.userId);
            const mYield = Number(c.marketYield);
            const effYield = c.ownerId ? Math.min(Number(c.ownerYield ?? mYield), mYield) : mYield;
            const roundsSince = currentRound - Number(p.lastWithdrawRound ?? 0);
            return {
              ...p,
              username: u?.username || 'Desconhecido',
              expectedReturnPerRound: Number(p.shares) * mYield,
              actualReturnPerRound: Number(p.shares) * effYield,
              ownerSkimFromInvestor: Number(p.shares) * Math.max(0, mYield - effYield),
              roundsUntilWithdraw: Math.max(0, 3 - roundsSince),
            };
          });
        const totalShares = investors.reduce((acc, i) => acc + Number(i.shares), 0);
        const nonOwnerInvestors = investors.filter((i) => Number(i.userId) !== Number(c.ownerId));
        const reportIds = Object.keys(c.reports || {}).filter((uid) =>
          nonOwnerInvestors.some((i) => String(i.userId) === String(uid))
        );
        const reportPercent =
          nonOwnerInvestors.length > 0 ? Math.round((reportIds.length / nonOwnerInvestors.length) * 100) : 0;
        const effectiveYield = c.ownerId ? Number(c.ownerYield) : Number(c.marketYield);
        const ownerSkimPerShare = c.ownerId ? Math.max(0, Number(c.marketYield) - Number(c.ownerYield)) : 0;
        return {
          ...c,
          ownerName: c.ownerId ? findUser(g, c.ownerId)?.username || null : null,
          effectiveYield,
          ownerSkimPerShare,
          ownerSkimPerRound: ownerSkimPerShare * totalShares,
          totalShares,
          investors,
          reportIds,
          reportsCount: reportIds.length,
          nonOwnerInvestorsCount: nonOwnerInvestors.length,
          reportPercent,
        };
      });

    const requests = listOf(g.company_requests)
      .filter((r) => r.status === 'pending')
      .map((r) => {
        const comp = g.companies[String(r.companyId)] || {};
        return {
          ...r,
          username: findUser(g, r.userId)?.username || 'Desconhecido',
          companyName: comp.name || 'Companhia',
          emoji: comp.emoji || '🏢',
          companyPrice: comp.companyPrice || 0,
        };
      })
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

    return makeResponse({ round: currentRound, companies, requests }, 200);
  }

  return makeResponse({ error: 'Rota não encontrada' }, 404);
}

// --- DROP-IN REPLACEMENT PARA Socket.IO (tempo real via Firebase RTDB) ---
export function createRealtimeSocket() {
  const listeners = new Map();
  const sessionId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const sessionStartTs = Date.now();
  let currentUserId = null;
  let unsubUserEvents = null;
  let lastResetSeq = null;
  let lastFeriasBalance = null;
  let firstGameSnapshot = true;

  const fire = (event, payload) => {
    const setFns = listeners.get(event);
    if (!setFns) return;
    for (const fn of Array.from(setFns)) {
      try {
        fn(payload);
      } catch (e) {
        console.error('Erro no listener', event, e);
      }
    }
  };

  // Escuta mudanças globais no jogo em tempo real
  ensureInitialized().then(() => {
    onValue(gameRef, (snap) => {
      if (!snap.exists()) return;
      const g = normalizeGame(snap.val());
      const ferias = findByUsername(g, 'Férias');
      const feriasBal = ferias?.balance ?? 0;

      if (!firstGameSnapshot && lastResetSeq !== null && g.resetSeq > lastResetSeq) {
        fire('game_reset');
      }
      lastResetSeq = g.resetSeq;

      if (lastFeriasBalance === null || feriasBal !== lastFeriasBalance) {
        lastFeriasBalance = feriasBal;
        fire('ferias_updated', { balance: feriasBal });
      }

      if (!firstGameSnapshot) {
        fire('game_updated');
        fire('market_updated');
        fire('cards_updated');
        fire('card_requests_updated');
        fire('investments_updated');
      }
      firstGameSnapshot = false;
    });

    // Presença online em tempo real
    onValue(ref(rtdb, 'presence'), (snap) => {
      const val = snap.val() || {};
      const onlineIds = Object.keys(val).filter((uid) => val[uid] && Object.keys(val[uid]).length > 0);
      fire('online_users', onlineIds);
    });
  });

  const detachUser = () => {
    if (unsubUserEvents) {
      unsubUserEvents();
      unsubUserEvents = null;
    }
    if (currentUserId) {
      remove(ref(rtdb, `presence/${currentUserId}/${sessionId}`)).catch(() => {});
      currentUserId = null;
    }
  };

  const attachUser = (userId) => {
    const uid = String(userId);
    if (currentUserId === uid) return;
    detachUser();
    currentUserId = uid;
    const pRef = ref(rtdb, `presence/${uid}/${sessionId}`);
    set(pRef, true).catch(() => {});
    onDisconnect(pRef).remove().catch(() => {});

    const evRef = ref(rtdb, `events/${uid}`);
    unsubUserEvents = onChildAdded(evRef, (snap) => {
      const item = snap.val();
      if (!item) return;
      // Remove evento consumido para manter o banco limpo
      remove(snap.ref).catch(() => {});
      if (item.ts && item.ts >= sessionStartTs - 5000) {
        fire(item.event, item.data);
      }
    });
  };

  const handleAction = async (event, payload) => {
    if (event === 'join') {
      attachUser(payload);
      return;
    }
    if (event === 'leave') {
      detachUser();
      return;
    }

    if (event === 'start_game') {
      await mutateGame((g) => {
        g.state.isStarted = 1;
        return null;
      });
      return;
    }

    if (event === 'reset_game') {
      await mutateGame((g) => {
        const fresh = createInitialGame();
        g.state = fresh.state;
        g.nextIds = fresh.nextIds;
        g.users = fresh.users;
        g.transactions = {};
        g.loans = {};
        g.properties = {};
        g.special_cards = fresh.special_cards;
        g.card_use_requests = {};
        g.companies = fresh.companies;
        g.investments = {};
        g.company_requests = {};
        g.resetSeq = (g.resetSeq || 0) + 1;
        return null;
      });
      // Limpa presença online e fila de notificações antigas no Firebase
      remove(ref(rtdb, 'presence')).catch(() => {});
      remove(ref(rtdb, 'events')).catch(() => {});
      return;
    }

    if (event === 'remove_player') {
      const userId = Number(payload);
      const { error } = await mutateGame((g, ctx) => {
        const user = findUser(g, userId);
        if (!user || user.role !== 'player') return 'Jogador não encontrado.';
        for (const c of listOf(g.special_cards)) {
          if (Number(c.ownerId) === userId) {
            c.ownerId = null;
            c.usesUsed = 0;
          }
        }
        for (const [k, p] of Object.entries(g.properties)) {
          if (!p) continue;
          if (Number(p.sellerId) === userId && p.status !== 'sold') {
            delete g.properties[k];
          } else {
            if (Number(p.sellerId) === userId) p.sellerId = null;
            if (Number(p.buyerId) === userId) p.buyerId = null;
          }
        }
        for (const t of listOf(g.transactions)) {
          if (Number(t.senderId) === userId) t.senderId = null;
          if (Number(t.receiverId) === userId) t.receiverId = null;
        }
        for (const [k, l] of Object.entries(g.loans)) {
          if (l && Number(l.userId) === userId) delete g.loans[k];
        }
        for (const [k, r] of Object.entries(g.card_use_requests)) {
          if (r && (Number(r.userId) === userId || Number(r.receiverId) === userId)) {
            delete g.card_use_requests[k];
          }
        }
        // Investimentos e companhias do jogador removido
        for (const comp of listOf(g.companies)) {
          if (Number(comp.ownerId) === userId) {
            comp.ownerId = null;
            comp.ownerYield = comp.marketYield;
            comp.embezzledTotal = 0;
            comp.reports = {};
            comp.investigation = null;
          }
          if (comp.reports && comp.reports[String(userId)]) {
            delete comp.reports[String(userId)];
          }
        }
        for (const [k, inv] of Object.entries(g.investments)) {
          if (inv && Number(inv.userId) === userId) delete g.investments[k];
        }
        for (const [k, req] of Object.entries(g.company_requests)) {
          if (req && Number(req.userId) === userId) delete g.company_requests[k];
        }
        ctx.pushEvent(userId, 'account_removed', { username: user.username });
        delete g.users[String(userId)];
        return null;
      });
      if (error) fire('pix_error', error);
      else remove(ref(rtdb, `presence/${userId}`)).catch(() => {});
      return;
    }

    if (event === 'release_jail') {
      const userId = Number(payload);
      const { error } = await mutateGame((g, ctx) => {
        const user = findUser(g, userId);
        if (!user || user.role !== 'player') return 'Jogador não encontrado.';
        if (Number(user.jailedRounds) <= 0) return `${user.username} não está preso.`;
        user.jailedRounds = 0;
        ctx.pushEvent(userId, 'jail_released', null);
        return null;
      });
      if (error) fire('pix_error', error);
      return;
    }

    if (event === 'next_round') {
      await mutateGame((g, ctx) => {
        g.state.round = Number(g.state.round || 0) + 1;

        for (const u of listOf(g.users)) {
          if (u.role === 'player' && Number(u.jailedRounds) > 0) {
            if (Number(u.jailedRounds) === 1) ctx.pushEvent(u.id, 'jail_released', null);
            u.jailedRounds = Math.max(Number(u.jailedRounds) - 1, 0);
          }
        }

        for (const [k, loan] of Object.entries(g.loans)) {
          if (!loan) continue;
          loan.roundsLeft = Number(loan.roundsLeft) - 1;
          if (loan.roundsLeft <= 0) {
            const u = findUser(g, loan.userId);
            if (u) {
              u.balance -= loan.totalToPay;
              if (checkBankruptcy(u)) ctx.pushEvent(u.id, 'bankrupt', null);
              ctx.pushEvent(u.id, 'debt_collected', { amount: loan.totalToPay, newBalance: u.balance });
            }
            delete g.loans[k];
          }
        }

        // --- INVESTIMENTOS: paga rendimentos da rodada e ajusta cota/retorno pela demanda ---
        const banco = findByUsername(g, 'Banco');
        const allPositions = listOf(g.investments).filter((p) => Number(p.shares) > 0);

        for (const comp of listOf(g.companies)) {
          const compPositions = allPositions.filter((p) => Number(p.companyId) === Number(comp.id));
          const marketYield = Number(comp.marketYield || comp.baseYield);
          const effectiveYield = comp.ownerId ? Math.min(Number(comp.ownerYield ?? marketYield), marketYield) : marketYield;
          const ownerSkimPerShare = comp.ownerId ? Math.max(0, marketYield - effectiveYield) : 0;

          let totalSkim = 0;
          for (const pos of compPositions) {
            const invUser = findUser(g, pos.userId);
            if (!invUser || invUser.isBankrupt || Number(invUser.jailedRounds) > 0) continue;
            const payout = Number(pos.shares) * effectiveYield;
            if (payout > 0) {
              invUser.balance += payout;
              if (banco) banco.balance -= payout;
              addTransaction(g, banco?.id, invUser.id, payout);
              ctx.pushEvent(invUser.id, 'pix_received', {
                from: `${comp.emoji} ${comp.name} (rendimento de ${pos.shares} cota${pos.shares > 1 ? 's' : ''})`,
                amount: payout,
                newBalance: invUser.balance,
              });
            }
            if (ownerSkimPerShare > 0) {
              totalSkim += Number(pos.shares) * ownerSkimPerShare;
            }
          }

          // Diferença retida pelo dono ao baixar a rentabilidade vai pro bolso dele
          if (comp.ownerId && totalSkim > 0) {
            const owner = findUser(g, comp.ownerId);
            if (owner && !owner.isBankrupt && Number(owner.jailedRounds) <= 0) {
              owner.balance += totalSkim;
              comp.skimmedTotal = Number(comp.skimmedTotal || 0) + totalSkim;
              if (banco) banco.balance -= totalSkim;
              addTransaction(g, banco?.id, owner.id, totalSkim);
              ctx.pushEvent(owner.id, 'pix_received', {
                from: `${comp.emoji} ${comp.name} (margem retida da rentabilidade)`,
                amount: totalSkim,
                newBalance: owner.balance,
              });
            }
          }

          // Ajuste proporcional de preço da cota e rentabilidade para a PRÓXIMA rodada
          const purchases = Number(comp.roundPurchases || 0);
          const uniqueBuyers = Object.keys(comp.roundBuyers || {}).length;
          const minPrice = round1000(comp.baseSharePrice * 0.5);
          const maxPrice = round1000(comp.baseSharePrice * 2.2);
          const yieldRatio = Number(comp.baseYield) / Number(comp.baseSharePrice);

          if (purchases > 0) {
            // Quanto mais compradores e cotas na rodada, mais sobe (entre +10% e +25%)
            const factor = Math.min(0.25, 0.08 + uniqueBuyers * 0.05 + purchases * 0.02);
            comp.sharePrice = Math.min(maxPrice, round1000(comp.sharePrice * (1 + factor)));
            comp.marketYield = round1000(comp.sharePrice * yieldRatio);
            comp.trend = 'up';
          } else {
            // Ninguém comprou nessa rodada: cota e retorno caem -10%
            comp.sharePrice = Math.max(minPrice, round1000(comp.sharePrice * 0.9));
            comp.marketYield = round1000(comp.sharePrice * yieldRatio);
            comp.trend = 'down';
          }

          if (!comp.ownerId) {
            comp.ownerYield = comp.marketYield;
          } else {
            comp.ownerYield = Math.min(Number(comp.ownerYield ?? comp.marketYield), comp.marketYield);
          }
          comp.roundPurchases = 0;
          comp.roundBuyers = {};
        }

        return null;
      });
      return;
    }

    if (event === 'take_loan') {
      const { userId, amount } = payload;
      const { error, localResult } = await mutateGame((g, ctx) => {
        const user = findUser(g, userId);
        if (!user) return 'Usuário não encontrado.';
        if (user.isBankrupt) return 'Você faliu e não pode pegar empréstimos.';
        const maxLoan = Math.max(0, user.balance * 0.5);
        if (amount > maxLoan || amount <= 0) {
          return `Você só pode pedir até 50% do seu saldo. Máximo: M$ ${maxLoan.toLocaleString('pt-BR')}`;
        }
        if (amount % 1000 !== 0) return 'Empréstimo deve ser múltiplo de 1.000';
        const totalToPay = amount * 1.5;
        user.balance += amount;
        const id = g.nextIds.loan++;
        g.loans[String(id)] = { id, userId: user.id, amount, totalToPay, roundsLeft: 6 };
        ctx.setLocalResult({ amount, totalToPay, newBalance: user.balance });
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('loan_approved', localResult);
      return;
    }

    if (event === 'pix') {
      const { senderId, receiverId, amount } = payload;
      const { error, localResult } = await mutateGame((g, ctx) => {
        if (amount % 1000 !== 0) return 'Transferências devem ser múltiplos de 1.000!';
        const sender = findUser(g, senderId);
        if (!sender) return 'Remetente não encontrado.';
        if (sender.isBankrupt) return 'Você faliu e está fora do jogo. Não pode enviar nem receber dinheiro.';
        const receiver = findUser(g, receiverId);
        if (!receiver) return 'Destinatário não encontrado.';
        if (receiver.isBankrupt) return `${receiver.username} faliu e está fora do jogo. Não é possível enviar dinheiro para ele.`;
        if (receiver.role === 'player' && Number(receiver.jailedRounds) > 0) {
          return `${receiver.username} está preso na cadeia e não pode receber pagamentos.`;
        }
        if (sender.role === 'player' && sender.balance <= 0) {
          const canPay = receiver.role === 'player' || receiver.username === 'Férias';
          if (!canPay) return 'Seu saldo está zerado. Você só pode pagar outros jogadores e impostos (Férias).';
        }
        if (sender.role === 'player' && sender.balance - amount < -1500000) {
          return 'Limite de saldo negativo excedido (-1.500.000).';
        }

        const banco = findByUsername(g, 'Banco');
        const cards = listOf(g.special_cards);
        let effectiveAmount = amount;

        if (sender.role === 'system' && sender.username === 'Banco' && receiver.role === 'player') {
          const biquini = cards.find((c) => c.effect === 'biquini' && Number(c.ownerId) === Number(receiver.id));
          if (biquini) {
            effectiveAmount = amount + Math.ceil((amount * 0.5) / 1000) * 1000;
          }
        }

        let kingBonus = 0;
        if (receiver.role === 'player' && receiver.balance < 1000000) {
          const king = cards.find((c) => c.effect === 'king' && Number(c.ownerId) === Number(receiver.id));
          if (king) {
            kingBonus = Math.ceil((effectiveAmount * 0.25) / 1000) * 1000;
            if (banco) banco.balance -= kingBonus;
          }
        }

        let curryBonus = 0;
        let curryOwner = null;
        const curry = cards.find((c) => c.effect === 'curry' && c.ownerId);
        if (curry) {
          curryOwner = findUser(g, curry.ownerId);
          if (curryOwner) {
            curryBonus = Math.ceil((effectiveAmount * 0.1) / 1000) * 1000;
            if (banco) banco.balance -= curryBonus;
            curryOwner.balance += curryBonus;
          }
        }

        let paidToReceiver = effectiveAmount + kingBonus;
        if (receiver.role === 'player' && sender.username === 'Férias') {
          const tigrinho = cards.find((c) => c.effect === 'tigrinho' && Number(c.ownerId) === Number(receiver.id));
          if (tigrinho) paidToReceiver *= 2;
        }

        sender.balance -= effectiveAmount;
        receiver.balance += paidToReceiver;
        addTransaction(g, sender.id, receiver.id, paidToReceiver);

        if (checkBankruptcy(sender)) ctx.pushEvent(sender.id, 'bankrupt', null);

        ctx.setLocalResult({ amount, newBalance: sender.balance, to: receiver.username });
        ctx.pushEvent(receiver.id, 'pix_received', {
          from: sender.username,
          amount: paidToReceiver,
          newBalance: receiver.balance,
        });
        if (curryOwner && curryBonus > 0) {
          ctx.pushEvent(curryOwner.id, 'pix_received', {
            from: 'KING CURRY CARD (+10% da transferência)',
            amount: curryBonus,
            newBalance: curryOwner.balance,
          });
        }
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('pix_success', localResult);
      return;
    }

    // Comprar Casa: 20% vai para as Férias e 80% vai para o Banco
    if (event === 'buy_house') {
      const { userId, amount } = payload;
      const val = Number(amount);
      const { error, localResult } = await mutateGame((g, ctx) => {
        if (!val || val <= 0 || val % 1000 !== 0) {
          return 'O valor da casa deve ser múltiplo de 1.000!';
        }
        const user = findUser(g, userId);
        if (!user) return 'Usuário não encontrado.';
        if (user.isBankrupt) return 'Você faliu e está fora do jogo.';
        if (user.balance <= 0) return 'Seu saldo está zerado. Você não pode comprar casas.';
        if (user.balance - val < -1500000) return 'Limite de saldo negativo excedido (-1.500.000).';

        const banco = findByUsername(g, 'Banco');
        const ferias = findByUsername(g, 'Férias');
        const feriasShare = Math.round((val * 0.2) / 1000) * 1000;
        const bancoShare = val - feriasShare;

        user.balance -= val;
        if (banco && bancoShare > 0) {
          banco.balance += bancoShare;
          addTransaction(g, user.id, banco.id, bancoShare);
        }
        if (ferias && feriasShare > 0) {
          ferias.balance += feriasShare;
          addTransaction(g, user.id, ferias.id, feriasShare);
        }

        // KING CURRY CARD: +10% sobre a compra
        const curry = listOf(g.special_cards).find((c) => c.effect === 'curry' && c.ownerId);
        if (curry) {
          const curryOwner = findUser(g, curry.ownerId);
          if (curryOwner) {
            const curryBonus = Math.ceil((val * 0.1) / 1000) * 1000;
            if (banco) banco.balance -= curryBonus;
            curryOwner.balance += curryBonus;
            ctx.pushEvent(curryOwner.id, 'pix_received', {
              from: 'KING CURRY CARD (+10% compra de casa)',
              amount: curryBonus,
              newBalance: curryOwner.balance,
            });
          }
        }

        if (checkBankruptcy(user)) ctx.pushEvent(user.id, 'bankrupt', null);

        ctx.setLocalResult({
          amount: val,
          newBalance: user.balance,
          to: `Casa (Banco M$ ${bancoShare.toLocaleString('pt-BR')} + Férias M$ ${feriasShare.toLocaleString('pt-BR')})`,
        });
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('pix_success', localResult);
      return;
    }

    if (event === 'refund_transaction') {
      const txId = Number(payload);
      await mutateGame((g, ctx) => {
        const tx = g.transactions[String(txId)];
        if (!tx || tx.status !== 'completed') return 'Transação inválida.';
        const sender = findUser(g, tx.senderId);
        const receiver = findUser(g, tx.receiverId);
        if (sender?.isBankrupt) {
          ctx.pushEvent(sender.id, 'pix_error', 'Jogador faliu e está fora do jogo. Estorno não permitido.');
          return 'Estorno não permitido.';
        }
        if (sender) sender.balance += tx.amount;
        if (receiver) receiver.balance -= tx.amount;
        tx.status = 'refunded';
        if (sender) {
          ctx.pushEvent(sender.id, 'pix_received', {
            from: `Estorno (${receiver?.username || 'Banco'})`,
            amount: tx.amount,
            newBalance: sender.balance,
          });
        }
        return null;
      });
      return;
    }

    if (event === 'buy_special_card') {
      const { userId, cardId } = payload;
      const { error, localResult } = await mutateGame((g, ctx) => {
        const user = findUser(g, userId);
        if (!user) return 'Usuário não encontrado.';
        if (user.isBankrupt) return 'Você faliu e está fora do jogo.';
        if (user.balance <= 0) return 'Seu saldo está zerado. Você não pode comprar cartões.';
        const card = g.special_cards[String(cardId)];
        if (!card) return 'Cartão não encontrado.';
        if (card.ownerId) {
          const owner = findUser(g, card.ownerId);
          return `Este cartão já foi comprado por ${owner?.username || 'outro jogador'}. Só existe 1 unidade e não há revenda.`;
        }
        if (user.balance < card.price) {
          return `Saldo insuficiente. O cartão ${card.name} custa M$ ${card.price.toLocaleString('pt-BR')}.`;
        }
        const banco = findByUsername(g, 'Banco');
        card.ownerId = user.id;
        user.balance -= card.price;
        if (banco) banco.balance += card.price;
        addTransaction(g, user.id, banco?.id, card.price);
        ctx.setLocalResult({ amount: card.price, newBalance: user.balance, to: `Cartão ${card.name}` });
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('pix_success', localResult);
      return;
    }

    if (event === 'request_card_use') {
      const { userId, cardId, receiverId, amount } = payload;
      const { error, localResult } = await mutateGame((g, ctx) => {
        const user = findUser(g, userId);
        const card = g.special_cards[String(cardId)];
        if (!user || !card) return 'Cartão ou usuário não encontrado.';
        if (Number(card.ownerId) !== Number(user.id)) return 'Você não possui este cartão.';
        if (card.maxUses > 0 && card.usesUsed >= card.maxUses) return 'Este cartão não tem mais usos disponíveis.';
        const already = listOf(g.card_use_requests).find(
          (r) => Number(r.cardId) === Number(card.id) && Number(r.userId) === Number(user.id) && r.status === 'pending'
        );
        if (already) return 'Já existe um pedido em aprovação para este cartão.';

        if (['adventure', 'cassudo', 'adventurex'].includes(card.effect)) {
          if (!receiverId || !amount || amount <= 0) return 'Escolha a pessoa e o valor a pagar.';
          if (amount % 1000 !== 0) return 'O valor deve ser múltiplo de 1.000.';
          const receiver = findUser(g, receiverId);
          if (!receiver || receiver.role !== 'player' || Number(receiver.id) === Number(user.id)) {
            return 'Destinatário inválido. Escolha outro jogador.';
          }
          if (receiver.isBankrupt) return 'Esse jogador faliu e está fora do jogo.';
        }
        if (card.effect === 'patria' || card.effect === 'deep') {
          if (!amount || amount <= 0) return 'Informe o valor do imposto (Férias).';
          if (amount % 1000 !== 0) return 'O valor deve ser múltiplo de 1.000.';
        }
        if (card.effect === 'snopy' && user.balance >= 0) {
          return 'Seu saldo já está positivo. Use o cartão quando estiver no vermelho.';
        }
        if (card.effect === 'caveira') {
          if (!receiverId) return 'Escolha quem vai para a cadeia.';
          const receiver = findUser(g, receiverId);
          if (!receiver || receiver.role !== 'player' || Number(receiver.id) === Number(user.id)) {
            return 'Destinatário inválido. Escolha outro jogador.';
          }
          if (receiver.isBankrupt) return 'Esse jogador faliu e está fora do jogo.';
          if (Number(receiver.jailedRounds) > 0) return 'Esse jogador já está preso na cadeia.';
        }

        const id = g.nextIds.cardReq++;
        g.card_use_requests[String(id)] = {
          id,
          cardId: card.id,
          userId: user.id,
          receiverId: receiverId ? Number(receiverId) : null,
          amount: amount ? Number(amount) : null,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        ctx.setLocalResult({ cardName: card.name });
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('card_request_sent', localResult);
      return;
    }

    if (event === 'approve_card_use') {
      const { requestId, approved } = payload;
      await mutateGame((g, ctx) => {
        const req = g.card_use_requests[String(requestId)];
        if (!req || req.status !== 'pending') return 'Pedido inválido.';
        const card = g.special_cards[String(req.cardId)];
        const user = findUser(g, req.userId);
        if (!card || !user) return 'Cartão ou usuário não encontrado.';

        if (approved) {
          const evs = [];
          const err = applyCardEffect(g, user, card, req.receiverId, req.amount, evs);
          if (err) {
            req.status = 'denied';
            ctx.pushEvent(req.userId, 'pix_error', `Uso do cartão ${card.name} negado: ${err}`);
            return null;
          }
          evs.forEach((e) => ctx.pushEvent(e.userId, e.event, e.data));
          req.status = 'approved';
          if (card.maxUses > 0) card.usesUsed = Number(card.usesUsed || 0) + 1;
          ctx.pushEvent(req.userId, 'card_use_approved', { cardName: card.name });
        } else {
          req.status = 'denied';
          ctx.pushEvent(req.userId, 'pix_error', `O Admin negou o uso do cartão ${card.name}.`);
        }
        return null;
      });
      return;
    }

    if (event === 'sell_property') {
      const { sellerId, askingPrice, description, numHouses } = payload;
      await mutateGame((g) => {
        const id = g.nextIds.prop++;
        g.properties[String(id)] = {
          id,
          sellerId: Number(sellerId),
          askingPrice: Number(askingPrice),
          bankOffer: Number(askingPrice) * 0.5,
          description: description || '',
          numHouses: Number(numHouses) || 0,
          status: 'pending_admin',
          createdAt: new Date().toISOString(),
        };
        return null;
      });
      return;
    }

    if (event === 'approve_listing') {
      const propertyId = Number(payload);
      await mutateGame((g) => {
        const prop = g.properties[String(propertyId)];
        if (prop && prop.status === 'pending_admin') prop.status = 'active';
        return null;
      });
      return;
    }

    if (event === 'cancel_listing') {
      const propertyId = Number(payload);
      await mutateGame((g) => {
        const prop = g.properties[String(propertyId)];
        if (prop) prop.status = 'canceled';
        return null;
      });
      return;
    }

    if (event === 'delete_listing') {
      const { propertyId, sellerId } = payload;
      const { error } = await mutateGame((g) => {
        const prop = g.properties[String(propertyId)];
        if (!prop) return null;
        if (Number(prop.sellerId) !== Number(sellerId)) return 'Você só pode excluir os seus próprios anúncios.';
        if (prop.status === 'sold') return 'Imóvel já vendido não pode ser excluído.';
        delete g.properties[String(propertyId)];
        return null;
      });
      if (error) fire('pix_error', error);
      return;
    }

    if (event === 'buy_property') {
      const { buyerId, propertyId } = payload;
      const { error, localResult } = await mutateGame((g, ctx) => {
        const prop = g.properties[String(propertyId)];
        if (!prop || prop.status !== 'active') return 'Imóvel não disponível.';
        const buyer = findUser(g, buyerId);
        if (!buyer) return 'Comprador não encontrado.';
        if (buyer.balance <= 0) return 'Seu saldo está zerado. Você não pode comprar imóveis.';
        if (buyer.balance < prop.askingPrice) return 'Saldo insuficiente para comprar este imóvel.';
        const seller = findUser(g, prop.sellerId);
        if (seller?.isBankrupt) return 'O vendedor faliu e está fora do jogo. Não é possível comprar este imóvel.';

        buyer.balance -= prop.askingPrice;
        if (seller) seller.balance += prop.askingPrice;
        prop.status = 'sold';
        prop.buyerId = buyer.id;
        prop.soldPrice = prop.askingPrice;
        prop.soldAt = new Date().toISOString();
        addTransaction(g, buyer.id, prop.sellerId, prop.askingPrice);

        ctx.setLocalResult({ amount: prop.askingPrice, newBalance: buyer.balance, to: 'Compra de Imóvel' });
        if (seller) {
          ctx.pushEvent(seller.id, 'property_sold', {
            property: prop.description,
            amount: prop.askingPrice,
            newBalance: seller.balance,
          });
          ctx.pushEvent(seller.id, 'pix_received', {
            from: `${buyer.username} (compra de imóvel)`,
            amount: prop.askingPrice,
            newBalance: seller.balance,
          });
        }
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('pix_success', localResult);
      return;
    }

    if (event === 'approve_bank_purchase') {
      const propertyId = Number(payload);
      await mutateGame((g, ctx) => {
        const prop = g.properties[String(propertyId)];
        if (!prop) return 'Imóvel não encontrado.';
        const seller = findUser(g, prop.sellerId);
        if (seller?.isBankrupt) return 'Vendedor faliu.';
        const banco = findByUsername(g, 'Banco');
        if (seller) seller.balance += prop.bankOffer;
        prop.status = 'sold';
        prop.buyerId = banco?.id || 2;
        prop.soldPrice = prop.bankOffer;
        prop.soldAt = new Date().toISOString();
        addTransaction(g, banco?.id || 2, prop.sellerId, prop.bankOffer);
        if (seller) {
          ctx.pushEvent(seller.id, 'property_sold', {
            property: prop.description,
            amount: prop.bankOffer,
            newBalance: seller.balance,
          });
          ctx.pushEvent(seller.id, 'pix_received', {
            from: 'Banco (compra de imóvel)',
            amount: prop.bankOffer,
            newBalance: seller.balance,
          });
        }
        return null;
      });
      return;
    }

    // --- INVESTIMENTOS ---

    // Jogador compra cotas de uma companhia
    if (event === 'buy_shares') {
      const { userId, companyId, quantity } = payload;
      const qty = Math.floor(Number(quantity) || 0);
      const { error, localResult } = await mutateGame((g, ctx) => {
        if (qty <= 0) return 'Informe uma quantidade válida de cotas (mínimo 1).';
        const user = findUser(g, userId);
        if (!user) return 'Usuário não encontrado.';
        if (user.isBankrupt) return 'Você faliu e não pode investir.';
        const comp = g.companies[String(companyId)];
        if (!comp) return 'Companhia não encontrada.';
        const cost = qty * Number(comp.sharePrice);
        if (user.balance < cost) {
          return `Saldo insuficiente. ${qty} cota(s) de ${comp.name} custam M$ ${cost.toLocaleString('pt-BR')}.`;
        }
        user.balance -= cost;
        comp.vaultBalance = Number(comp.vaultBalance || 0) + cost;
        comp.roundPurchases = Number(comp.roundPurchases || 0) + qty;
        if (!comp.roundBuyers) comp.roundBuyers = {};
        comp.roundBuyers[String(user.id)] = true;

        const key = `${comp.id}_${user.id}`;
        const currentRound = Number(g.state?.round || 0);
        const existing = g.investments[key];
        if (existing) {
          existing.shares = Number(existing.shares) + qty;
          existing.totalInvested = Number(existing.totalInvested) + cost;
        } else {
          g.investments[key] = {
            companyId: comp.id,
            userId: user.id,
            shares: qty,
            totalInvested: cost,
            lastWithdrawRound: currentRound,
          };
        }

        const banco = findByUsername(g, 'Banco');
        addTransaction(g, user.id, banco?.id, cost);
        ctx.setLocalResult({
          amount: cost,
          newBalance: user.balance,
          to: `${qty} cota(s) - ${comp.name}`,
        });
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('pix_success', localResult);
      return;
    }

    // Investidor saca/resgata suas cotas (a cada 3 rodadas)
    if (event === 'withdraw_shares') {
      const { userId, companyId, quantity } = payload;
      const qty = Math.floor(Number(quantity) || 0);
      const { error, localResult } = await mutateGame((g, ctx) => {
        if (qty <= 0) return 'Informe quantas cotas deseja resgatar.';
        const user = findUser(g, userId);
        if (!user) return 'Usuário não encontrado.';
        const comp = g.companies[String(companyId)];
        if (!comp) return 'Companhia não encontrada.';
        const key = `${comp.id}_${user.id}`;
        const pos = g.investments[key];
        if (!pos || Number(pos.shares) < qty) return 'Você não possui essa quantidade de cotas.';

        const currentRound = Number(g.state?.round || 0);
        const roundsPassed = currentRound - Number(pos.lastWithdrawRound ?? 0);
        if (roundsPassed < 3) {
          const faltam = 3 - roundsPassed;
          return `Você só pode sacar a cada 3 rodadas. Faltam ${faltam} rodada${faltam > 1 ? 's' : ''}.`;
        }

        const refund =
          qty === Number(pos.shares)
            ? Number(pos.totalInvested)
            : Math.min(Number(pos.totalInvested), round1000((Number(pos.totalInvested) / Number(pos.shares)) * qty));

        if (Number(comp.vaultBalance || 0) < refund) {
          return `🚫 Caixa da ${comp.name} sem fundos! O dono sacou o dinheiro investido (crime). Denuncie a companhia para abrir investigação!`;
        }

        comp.vaultBalance = Number(comp.vaultBalance) - refund;
        user.balance += refund;
        pos.shares = Number(pos.shares) - qty;
        pos.totalInvested = Math.max(0, Number(pos.totalInvested) - refund);
        pos.lastWithdrawRound = currentRound;
        if (pos.shares <= 0) {
          delete g.investments[key];
          if (comp.reports && comp.reports[String(user.id)]) {
            delete comp.reports[String(user.id)];
          }
        }

        const banco = findByUsername(g, 'Banco');
        addTransaction(g, banco?.id, user.id, refund);
        ctx.setLocalResult({
          from: `Resgate ${qty} cota(s) - ${comp.name}`,
          amount: refund,
          newBalance: user.balance,
        });
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('pix_received', localResult);
      return;
    }

    // Jogador solicita compra da companhia (somente o Admin transfere)
    if (event === 'request_buy_company') {
      const { userId, companyId } = payload;
      const { error, localResult } = await mutateGame((g, ctx) => {
        const user = findUser(g, userId);
        const comp = g.companies[String(companyId)];
        if (!user || !comp) return 'Usuário ou companhia não encontrada.';
        if (user.isBankrupt) return 'Você faliu e não pode comprar companhias.';
        if (comp.ownerId) return `${comp.name} já pertence a ${findUser(g, comp.ownerId)?.username || 'outro jogador'}.`;
        const already = listOf(g.company_requests).find(
          (r) => Number(r.companyId) === Number(comp.id) && Number(r.userId) === Number(user.id) && r.status === 'pending'
        );
        if (already) return 'Você já enviou um pedido de compra para esta companhia. Aguarde o Admin.';
        const id = g.nextIds.compReq++;
        g.company_requests[String(id)] = {
          id,
          companyId: comp.id,
          userId: user.id,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        ctx.setLocalResult({ message: `Pedido de compra da ${comp.name} enviado ao Admin!` });
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('investment_notice', localResult);
      return;
    }

    // Admin transfere a compra da companhia para um jogador
    if (event === 'transfer_company') {
      const { companyId, buyerId, price, requestId } = payload;
      const { error } = await mutateGame((g, ctx) => {
        const comp = g.companies[String(companyId)];
        const buyer = findUser(g, buyerId);
        if (!comp || !buyer || buyer.role !== 'player') return 'Companhia ou jogador inválido.';
        if (buyer.isBankrupt) return 'Esse jogador faliu.';
        const charge = Math.max(0, Number(price) || 0);
        if (charge > 0) {
          if (buyer.balance < charge) {
            return `${buyer.username} não tem saldo suficiente (precisa de M$ ${charge.toLocaleString('pt-BR')}).`;
          }
          const prevOwner = comp.ownerId ? findUser(g, comp.ownerId) : findByUsername(g, 'Banco');
          buyer.balance -= charge;
          if (prevOwner) prevOwner.balance += charge;
          addTransaction(g, buyer.id, prevOwner?.id, charge);
          ctx.pushEvent(buyer.id, 'pix_success', {
            amount: charge,
            newBalance: buyer.balance,
            to: `Compra da ${comp.name}`,
          });
        }
        comp.ownerId = buyer.id;
        comp.ownerYield = Number(comp.marketYield || comp.baseYield);
        comp.embezzledTotal = 0;
        comp.skimmedTotal = 0;
        comp.reports = {};
        comp.investigation = null;

        // Fecha pedidos pendentes dessa companhia
        for (const r of listOf(g.company_requests)) {
          if (Number(r.companyId) === Number(comp.id) && r.status === 'pending') {
            r.status = Number(r.id) === Number(requestId) || Number(r.userId) === Number(buyer.id) ? 'approved' : 'denied';
          }
        }
        ctx.pushEvent(buyer.id, 'investment_notice', {
          message: `🏢 Parabéns! O Admin transferiu a ${comp.emoji} ${comp.name} para você! Agora você administra a rentabilidade.`,
        });
        return null;
      });
      if (error) fire('pix_error', error);
      return;
    }

    // Admin nega pedido de compra de companhia
    if (event === 'deny_company_request') {
      const { requestId } = payload;
      await mutateGame((g, ctx) => {
        const req = g.company_requests[String(requestId)];
        if (!req || req.status !== 'pending') return null;
        req.status = 'denied';
        const comp = g.companies[String(req.companyId)];
        ctx.pushEvent(req.userId, 'pix_error', `O Admin negou seu pedido de compra da ${comp?.name || 'companhia'}.`);
        return null;
      });
      return;
    }

    // Dono ajusta a rentabilidade paga aos investidores (a diferença vai pro bolso dele na rodada)
    if (event === 'set_company_yield') {
      const { userId, companyId, newYield } = payload;
      const val = Number(newYield);
      const { error, localResult } = await mutateGame((g, ctx) => {
        const comp = g.companies[String(companyId)];
        if (!comp) return 'Companhia não encontrada.';
        if (Number(comp.ownerId) !== Number(userId)) return 'Apenas o dono da companhia pode alterar a rentabilidade.';
        if (isNaN(val) || val < 0) return 'Rentabilidade inválida.';
        if (val % 1000 !== 0) return 'A rentabilidade deve ser múltipla de 1.000.';
        if (val > Number(comp.marketYield)) {
          return `A rentabilidade máxima atual de mercado é M$ ${Number(comp.marketYield).toLocaleString('pt-BR')} por cota.`;
        }
        comp.ownerYield = val;
        const skim = Number(comp.marketYield) - val;
        ctx.setLocalResult({
          message:
            skim > 0
              ? `Rentabilidade da ${comp.name} ajustada para M$ ${val.toLocaleString('pt-BR')}/cota. Você embolsa M$ ${skim.toLocaleString('pt-BR')} por cota a cada rodada!`
              : `Rentabilidade da ${comp.name} ajustada para M$ ${val.toLocaleString('pt-BR')}/cota (100% repassado).`,
        });
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('investment_notice', localResult);
      return;
    }

    // Dono saca dinheiro investido do caixa da companhia (CRIME!)
    if (event === 'embezzle_company') {
      const { userId, companyId, amount } = payload;
      const { error, localResult } = await mutateGame((g, ctx) => {
        const comp = g.companies[String(companyId)];
        const owner = findUser(g, userId);
        if (!comp || !owner) return 'Companhia ou dono não encontrado.';
        if (Number(comp.ownerId) !== Number(userId)) return 'Apenas o dono pode acessar o caixa da companhia.';
        const vault = Number(comp.vaultBalance || 0);
        if (vault <= 0) return 'O caixa da companhia está vazio.';
        const take = amount ? Math.min(vault, Number(amount)) : vault;
        if (take <= 0 || take % 1000 !== 0) return 'Informe um valor múltiplo de 1.000.';

        comp.vaultBalance = vault - take;
        comp.embezzledTotal = Number(comp.embezzledTotal || 0) + take;
        owner.balance += take;
        const banco = findByUsername(g, 'Banco');
        addTransaction(g, banco?.id, owner.id, take);
        ctx.setLocalResult({
          from: `⚠️ Saque ilegal do caixa (${comp.name})`,
          amount: take,
          newBalance: owner.balance,
        });
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('pix_received', localResult);
      return;
    }

    // Investidor denuncia a companhia (70% dos investidores abre investigação!)
    if (event === 'report_company') {
      const { userId, companyId } = payload;
      const { error, localResult } = await mutateGame((g, ctx) => {
        const comp = g.companies[String(companyId)];
        const user = findUser(g, userId);
        if (!comp || !user) return 'Companhia ou jogador não encontrado.';
        if (!comp.ownerId) return 'Esta companhia não tem dono privado para denunciar.';
        if (Number(comp.ownerId) === Number(userId)) return 'Você não pode denunciar a própria companhia.';
        if (comp.investigation && comp.investigation.status === 'open') {
          return 'Já existe uma investigação aberta contra esta companhia!';
        }
        const pos = g.investments[`${comp.id}_${user.id}`];
        if (!pos || Number(pos.shares) <= 0) return 'Apenas investidores com cotas nesta companhia podem denunciar.';

        if (!comp.reports) comp.reports = {};
        if (comp.reports[String(user.id)]) return 'Você já denunciou esta companhia.';
        comp.reports[String(user.id)] = true;

        const nonOwnerInvestors = listOf(g.investments).filter(
          (p) => Number(p.companyId) === Number(comp.id) && Number(p.shares) > 0 && Number(p.userId) !== Number(comp.ownerId)
        );
        const reportedCount = nonOwnerInvestors.filter((p) => comp.reports[String(p.userId)]).length;
        const totalInvestors = nonOwnerInvestors.length;
        const percent = totalInvestors > 0 ? (reportedCount / totalInvestors) * 100 : 0;

        if (percent >= 70) {
          const stolen = Number(comp.embezzledTotal || 0) + Number(comp.skimmedTotal || 0);
          const owner = findUser(g, comp.ownerId);
          if (stolen > 0) {
            comp.investigation = {
              status: 'open',
              stolenAmount: stolen,
              reportedCount,
              totalInvestors,
              openedAtRound: Number(g.state?.round || 0),
            };
            ctx.pushEvent(comp.ownerId, 'investment_notice', {
              message: `🚨 INVESTIGAÇÃO ABERTA! ${Math.round(percent)}% dos investidores denunciaram a ${comp.name} e você foi descoberto! Valor desviado: M$ ${stolen.toLocaleString('pt-BR')}. Pague 50% (+25% multa) ou 100% (+5% multa).`,
            });
            for (const inv of nonOwnerInvestors) {
              ctx.pushEvent(inv.userId, 'investment_notice', {
                message: `⚖️ INVESTIGAÇÃO CONCLUÍDA! ${owner?.username || 'O dono'} desviou M$ ${stolen.toLocaleString('pt-BR')} da ${comp.name} e foi intimado a devolver com multa!`,
              });
            }
            ctx.setLocalResult({
              message: `⚖️ 70%+ alcançado! Investigação descobriu desvio de M$ ${stolen.toLocaleString('pt-BR')} por ${owner?.username}!`,
            });
          } else {
            comp.reports = {};
            for (const inv of nonOwnerInvestors) {
              ctx.pushEvent(inv.userId, 'investment_notice', {
                message: `✅ Investigação na ${comp.name} encerrada: nenhum desvio de caixa foi encontrado.`,
              });
            }
            ctx.setLocalResult({
              message: `✅ Investigação aberta (70%+), mas o caixa da ${comp.name} está limpo!`,
            });
          }
        } else {
          ctx.setLocalResult({
            message: `🚨 Denúncia registrada na ${comp.name}! (${reportedCount}/${totalInvestors} = ${Math.round(percent)}% — precisa de 70%).`,
          });
        }
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('investment_notice', localResult);
      return;
    }

    // Dono paga a dívida da investigação: 'half' (50% + multa 25%) ou 'full' (100% + multa 5%)
    if (event === 'pay_investigation_fine') {
      const { userId, companyId, mode } = payload;
      const { error, localResult } = await mutateGame((g, ctx) => {
        const comp = g.companies[String(companyId)];
        const owner = findUser(g, userId);
        if (!comp || !owner) return 'Companhia ou dono não encontrado.';
        if (Number(comp.ownerId) !== Number(userId)) return 'Apenas o dono investigado pode pagar a multa.';
        if (!comp.investigation || comp.investigation.status !== 'open') return 'Não há investigação aberta.';

        const stolen = Number(comp.investigation.stolenAmount || comp.embezzledTotal || 0);
        const returnAmount = mode === 'full' ? stolen : round1000(stolen * 0.5);
        const fineAmount = mode === 'full' ? round1000(stolen * 0.05) : round1000(stolen * 0.25);
        const totalCost = returnAmount + fineAmount;

        owner.balance -= totalCost;
        comp.vaultBalance = Number(comp.vaultBalance || 0) + returnAmount;
        const ferias = findByUsername(g, 'Férias');
        if (ferias) ferias.balance += fineAmount;
        addTransaction(g, owner.id, ferias?.id, totalCost);

        comp.embezzledTotal = 0;
        comp.skimmedTotal = 0;
        comp.ownerYield = Number(comp.marketYield || comp.baseYield);
        comp.reports = {};
        comp.investigation = {
          ...comp.investigation,
          status: 'settled',
          mode,
          amountReturned: returnAmount,
          finePaid: fineAmount,
        };

        if (checkBankruptcy(owner)) ctx.pushEvent(owner.id, 'bankrupt', null);

        const investors = listOf(g.investments).filter(
          (p) => Number(p.companyId) === Number(comp.id) && Number(p.shares) > 0 && Number(p.userId) !== Number(owner.id)
        );
        for (const inv of investors) {
          ctx.pushEvent(inv.userId, 'investment_notice', {
            message: `💰 ${owner.username} quitou a investigação da ${comp.name}! Devolveu M$ ${returnAmount.toLocaleString('pt-BR')} ao caixa + multa de M$ ${fineAmount.toLocaleString('pt-BR')}.`,
          });
        }

        ctx.setLocalResult({
          amount: totalCost,
          newBalance: owner.balance,
          to: `Acordo Judicial (${comp.name}: devolveu M$ ${returnAmount.toLocaleString('pt-BR')} + multa M$ ${fineAmount.toLocaleString('pt-BR')})`,
        });
        return null;
      });
      if (error) fire('pix_error', error);
      else if (localResult) fire('pix_success', localResult);
      return;
    }
  };

  return {
    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(fn);
    },
    off(event, fn) {
      if (!listeners.has(event)) return;
      if (fn) listeners.get(event).delete(fn);
      else listeners.delete(event);
    },
    emit(event, payload) {
      handleAction(event, payload).catch((e) => {
        console.error('Erro na ação Firebase:', event, e);
        fire('pix_error', 'Erro de conexão com o Firebase. Tente novamente.');
      });
    },
  };
}
