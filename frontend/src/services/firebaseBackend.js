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

function createInitialGame() {
  const now = new Date().toISOString();
  const special_cards = {};
  for (const c of DEFAULT_CARDS) {
    special_cards[String(c.id)] = { ...c };
  }
  return {
    state: { id: 1, round: 0, isStarted: 0, feriasTax: 50000 },
    nextIds: { user: 4, tx: 1, loan: 1, prop: 1, cardReq: 1 },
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
    version: 1,
    resetSeq: 0,
  };
}

function normalizeGame(raw) {
  if (!raw || !raw.state) return createInitialGame();
  const g = {
    state: raw.state || { id: 1, round: 0, isStarted: 0, feriasTax: 50000 },
    nextIds: { user: 4, tx: 1, loan: 1, prop: 1, cardReq: 1, ...(raw.nextIds || {}) },
    users: raw.users ? { ...raw.users } : {},
    transactions: raw.transactions ? { ...raw.transactions } : {},
    loans: raw.loans ? { ...raw.loans } : {},
    properties: raw.properties ? { ...raw.properties } : {},
    special_cards: raw.special_cards ? { ...raw.special_cards } : {},
    card_use_requests: raw.card_use_requests ? { ...raw.card_use_requests } : {},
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
        g.resetSeq = (g.resetSeq || 0) + 1;
        return null;
      });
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
