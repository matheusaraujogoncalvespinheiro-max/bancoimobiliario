import { useState, useEffect } from 'react';
import { LogOut, PlusCircle, Gift, Landmark, Clock, RefreshCcw, ScrollText, PiggyBank, HandCoins, CreditCard, Check, X, Trash2 } from 'lucide-react';
import { syncGameSnapshot, syncTransaction, syncMarket, syncLoans } from '../services/firebase';
import { apiFetch } from '../services/firebaseBackend';

function formatarNumero(valor) {
  const num = String(valor).replace(/\D/g, '');
  if (!num) return '';
  return Number(num).toLocaleString('pt-BR');
}

function desformatarNumero(valor) {
  if (!valor) return 0;
  return Number(String(valor).replace(/\./g, '').replace(',', '.')) || 0;
}

export default function AdminPanel({ socket, onLogout }) {
  const [activeTab, setActiveTab] = useState('jogadores'); // jogadores, mercado, extrato, emprestimos

  const [gameState, setGameState] = useState(null);
  const [users, setUsers] = useState([]);
  const [market, setMarket] = useState([]);
  const [salesHistory, setSalesHistory] = useState([]);
  const [history, setHistory] = useState([]);
  const [loans, setLoans] = useState([]);
  const [specialCards, setSpecialCards] = useState([]);
  const [cardRequests, setCardRequests] = useState([]);
  const [investmentsData, setInvestmentsData] = useState({ round: 0, companies: [], requests: [] });
  const [transferBuyer, setTransferBuyer] = useState({});
  const [transferPrice, setTransferPrice] = useState({});

  const [bancoId, setBancoId] = useState(null);
  const [feriasId, setFeriasId] = useState(null);
  const [feriasBalance, setFeriasBalance] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState([]);

  // Formulários
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  
  const [payPlayerId, setPayPlayerId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [feriasWinnerId, setFeriasWinnerId] = useState('');

  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      const res = await apiFetch('/api/game_state');
      const data = await res.json();
      if (data.state) setGameState(data.state);
      
      if (data.users && Array.isArray(data.users)) {
        const players = data.users.filter(u => u.role === 'player');
        setUsers(players);
        syncGameSnapshot(data.state, data.users);

        const banco = data.users.find(u => u.username === 'Banco');
        if (banco) setBancoId(banco.id);

        const ferias = data.users.find(u => u.username === 'Férias');
        if (ferias) {
          setFeriasId(ferias.id);
          setFeriasBalance(ferias.balance);
        }
      }
    } catch (e) { console.error(e); }
  };

  const fetchHistory = async () => {
    try {
      const res = await apiFetch('/api/history');
      const data = await res.json();
      if (Array.isArray(data)) {
        setHistory(data);
        data.forEach(tx => syncTransaction(tx));
      }
    } catch (e) { console.error(e); }
  };

  const fetchMarket = async () => {
    try {
      const [res, hRes] = await Promise.all([
        apiFetch('/api/market?role=admin'),
        apiFetch('/api/market/history')
      ]);
      const data = await res.json();
      const hData = await hRes.json();
      if (Array.isArray(data)) {
        setMarket(data);
        data.forEach(p => syncMarket(p));
      }
      if (Array.isArray(hData)) setSalesHistory(hData);
    } catch (e) { console.error(e); }
  };

  const fetchLoans = async () => {
    try {
      const res = await apiFetch('/api/loans');
      const data = await res.json();
      if (Array.isArray(data)) {
        setLoans(data);
        syncLoans(data);
      }
    } catch (e) { console.error(e); }
  };

  const fetchSpecialCards = async () => {
    try {
      const res = await apiFetch('/api/special_cards');
      const data = await res.json();
      if (Array.isArray(data)) setSpecialCards(data);
    } catch (e) { console.error(e); }
  };

  const fetchCardRequests = async () => {
    try {
      const res = await apiFetch('/api/card_use_requests');
      const data = await res.json();
      if (Array.isArray(data)) setCardRequests(data);
    } catch (e) { console.error(e); }
  };

  const fetchInvestments = async () => {
    try {
      const res = await apiFetch('/api/investments');
      const data = await res.json();
      if (data && Array.isArray(data.companies)) setInvestmentsData(data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    fetchData();
    fetchHistory();
    fetchMarket();
    fetchLoans();
    fetchSpecialCards();
    fetchCardRequests();
    fetchInvestments();

    socket.on('game_updated', () => { fetchData(); fetchHistory(); fetchLoans(); fetchInvestments(); });
    socket.on('market_updated', () => { fetchMarket(); fetchHistory(); });
    socket.on('online_users', (ids) => setOnlineUsers(ids));
    socket.on('cards_updated', () => fetchSpecialCards());
    socket.on('card_requests_updated', () => fetchCardRequests());
    socket.on('investments_updated', () => fetchInvestments());

    return () => {
      socket.off('game_updated');
      socket.off('market_updated');
      socket.off('online_users');
      socket.off('cards_updated');
      socket.off('card_requests_updated');
      socket.off('investments_updated');
    };
  }, [socket]);

  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  // Controles de Jogo
  const handleStartGame = () => socket.emit('start_game');
  const handleNextRound = () => socket.emit('next_round');

  // Criar Usuário
  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, initialBalance: desformatarNumero(initialBalance) })
      });
      if (res.ok) {
        showMessage('Conta criada com sucesso!');
        setUsername(''); setPassword(''); setInitialBalance('');
      } else {
        const data = await res.json();
        showMessage(data.error);
      }
    } catch (err) {
      showMessage('Erro ao criar conta');
    }
  };

  const handlePayFromBank = (e) => {
    e.preventDefault();
    const valor = desformatarNumero(payAmount);
    if (!payPlayerId || !valor || !bancoId) return;
    socket.emit('pix', { senderId: bancoId, receiverId: Number(payPlayerId), amount: valor });
    showMessage(`M$ ${valor.toLocaleString('pt-BR')} pago com sucesso!`);
    setPayAmount(''); setPayPlayerId('');
  };

  const handleReleaseFerias = (e) => {
    e.preventDefault();
    if (!feriasWinnerId || !feriasId || feriasBalance <= 0) return showMessage('Pote vazio ou jogador não selecionado.');
    socket.emit('pix', { senderId: feriasId, receiverId: Number(feriasWinnerId), amount: feriasBalance });
    showMessage('Férias liberadas!');
    setFeriasWinnerId('');
  };

  const handleRefund = (txId) => {
    if (confirm('Tem certeza que deseja estornar esta transação?')) {
      socket.emit('refund_transaction', txId);
      showMessage('Estorno solicitado!');
    }
  };

  const statusLabel = (status) => ({
    completed: 'Concluído',
    refunded: '🔁 Estornado'
  }[status] || status);

  const handleApprovePurchase = (propertyId) => {
    socket.emit('approve_bank_purchase', propertyId);
    showMessage('Compra pelo banco aprovada!');
  };

  const handleApproveCardUse = (requestId, approved) => {
    socket.emit('approve_card_use', { requestId, approved });
    showMessage(approved ? 'Uso do cartão autorizado!' : 'Uso do cartão negado.');
  };

  const handleResetGame = () => {
    if (
      !confirm(
        '⚠️ REINICIAR O JOGO?\n\nIsso vai APAGAR TODO MUNDO e ZERAR TUDO (jogadores, saldos, transações, imóveis, empréstimos, cartões, investimentos e rodadas) e começar do zero.\n\nDeseja continuar?'
      )
    ) {
      return;
    }
    socket.emit('reset_game');
    showMessage('🔄 Jogo reiniciado! Tudo foi zerado.');
  };

  const handleRemovePlayer = (u) => {
    if (!confirm(`Remover o jogador "${u.username}"?\n\nEle perderá saldo, cartões, imóveis e empréstimos. Essa ação não pode ser desfeita.`)) return;
    socket.emit('remove_player', u.id);
    showMessage(`Jogador ${u.username} removido!`);
  };

  const handleReleaseJail = (u) => {
    socket.emit('release_jail', u.id);
    showMessage(`${u.username} foi solto da cadeia!`);
  };

  return (
    <div className="container animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', gap: '12px', flexWrap: 'wrap' }}>
        <h2 style={{ color: 'var(--primary)', margin: 0 }}>Banqueiro</h2>
        <button className="btn-secondary" style={{ width: 'auto', padding: '8px 16px', color: 'var(--danger)' }} onClick={onLogout}>
          <LogOut size={18} /> Sair
        </button>
      </div>

      {/* Barra de quem está online */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px 14px', marginBottom: '24px' }}>
        <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
          🟢 {users.filter(u => onlineUsers.includes(String(u.id))).length} online
        </span>
        {users.map(u => {
          const isOnline = onlineUsers.includes(String(u.id));
          return (
            <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: isOnline ? '#f0fdf4' : 'white', borderRadius: '20px', padding: '4px 10px', border: `1px solid ${isOnline ? '#bbf7d0' : '#e2e8f0'}`, flexShrink: 0 }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: isOnline ? '#22c55e' : '#cbd5e1' }} />
              <span style={{ fontSize: '12px', fontWeight: '600', color: isOnline ? '#166534' : 'var(--text-muted)' }}>{u.username}</span>
            </div>
          );
        })}
      </div>

      {gameState && (
        <div className="glass" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--primary)', color: 'white' }}>
          <div>
            <h3 style={{ margin: 0 }}>Status do Jogo</h3>
            <p style={{ margin: 0, opacity: 0.8 }}>Rodada Atual: {gameState.round}</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {!gameState.isStarted ? (
              <button className="btn-secondary" onClick={handleStartGame}>Iniciar Jogo</button>
            ) : (
              <button className="btn-secondary" onClick={handleNextRound}><RefreshCcw size={18}/> Avançar Rodada</button>
            )}
            <button
              className="btn-secondary"
              style={{ background: '#dc2626', color: 'white', border: 'none' }}
              onClick={handleResetGame}
            >
              🔄 Reiniciar Jogo
            </button>
          </div>
        </div>
      )}

      {message && <div style={{ background: 'var(--success)', color: 'white', padding: '12px', borderRadius: '8px', marginBottom: '24px', textAlign: 'center', fontWeight: 'bold' }}>{message}</div>}

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', overflowX: 'auto', paddingBottom: '4px' }}>
        <button className={activeTab === 'jogadores' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('jogadores')}>Controle</button>
        <button className={activeTab === 'investimentos' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('investimentos')}>
          📈 Investimentos{(investmentsData.requests?.length || 0) > 0 ? ` (${investmentsData.requests.length})` : ''}
        </button>
        <button className={activeTab === 'emprestimos' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('emprestimos')}>Empréstimos</button>
        <button className={activeTab === 'extrato' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('extrato')}>Extrato Global</button>
        <button className={activeTab === 'mercado' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('mercado')}>Mercado</button>
        <button className={activeTab === 'cartoes' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('cartoes')}>Cartões</button>
      </div>

      {activeTab === 'jogadores' && (
        <div className="grid-dashboard">
          <div className="glass">
            <h3><PlusCircle size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }}/> Criar Jogador</h3>
            <form onSubmit={handleCreateAccount}>
              <input className="input-field" type="text" placeholder="Nome" value={username} onChange={e => setUsername(e.target.value)} required />
              <input className="input-field" type="password" placeholder="Senha" value={password} onChange={e => setPassword(e.target.value)} required />
              <input className="input-field" type="text" inputMode="numeric" placeholder="Saldo Inicial (ex: 2.500.000)" value={initialBalance} onChange={e => setInitialBalance(formatarNumero(e.target.value))} required />
              <button className="btn-primary" type="submit">Criar Conta</button>
            </form>
          </div>

          <div className="glass">
            <h3><Landmark size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }}/> Pagamento do Banco Central</h3>
            <form onSubmit={handlePayFromBank}>
              <select className="input-field" value={payPlayerId} onChange={e => setPayPlayerId(e.target.value)} required>
                <option value="" disabled>Para quem?</option>
                {users.map(u => <option key={u.id} value={u.id} disabled={!!u.isBankrupt}>{u.username}{u.isBankrupt ? ' (Faliu)' : ''}</option>)}
              </select>
              <input className="input-field" type="text" inputMode="numeric" placeholder="Valor (Múltiplos de 1.000)" value={payAmount} onChange={e => setPayAmount(formatarNumero(e.target.value))} required />
              <button className="btn-primary" type="submit">Pagar Jogador</button>
            </form>
          </div>

          <div className="glass" style={{ border: '2px solid #fde68a', background: '#fff9e6' }}>
            <h3 style={{ color: '#92400e' }}><PiggyBank size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }}/> Liberar Férias (M$ {feriasBalance.toLocaleString('pt-BR')})</h3>
            <form onSubmit={handleReleaseFerias}>
              <select className="input-field" style={{ background: 'white' }} value={feriasWinnerId} onChange={e => setFeriasWinnerId(e.target.value)} required>
                <option value="" disabled>Quem caiu nas Férias?</option>
                {users.map(u => <option key={u.id} value={u.id} disabled={!!u.isBankrupt}>{u.username}{u.isBankrupt ? ' (Faliu)' : ''}</option>)}
              </select>
              <button className="btn-primary" type="submit" style={{ background: '#d97706' }}>Liberar Pote</button>
            </form>
          </div>

          <div className="glass">
            <h3>Jogadores Atuais</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {users.map(u => (
                <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <span style={{ fontWeight: '600', textDecoration: u.isBankrupt ? 'line-through' : 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.username} {Number(u.jailedRounds) > 0 ? '⛓️' : ''}</span>
                    {Number(u.jailedRounds) > 0 && (
                      <button
                        className="btn-secondary"
                        style={{ padding: '4px 8px', color: '#166534', background: '#dcfce7', width: 'auto', fontSize: '12px' }}
                        onClick={() => handleReleaseJail(u)}
                        title={`Soltar ${u.username} da cadeia`}
                      >🔓 Soltar</button>
                    )}
                    <button
                      className="btn-secondary"
                      style={{ padding: '4px 8px', color: 'var(--danger)', background: '#fee2e2', width: 'auto', fontSize: '12px' }}
                      onClick={() => handleRemovePlayer(u)}
                      title={`Remover ${u.username}`}
                    ><Trash2 size={14} style={{ verticalAlign: 'middle' }}/> Remover</button>
                  </div>
                  <span style={{ color: u.balance < 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 'bold', flexShrink: 0 }}>M$ {u.balance.toLocaleString('pt-BR')}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass" style={{ border: '2px solid #fecaca', background: '#fff5f5' }}>
            <h3 style={{ color: 'var(--danger)' }}>🔄 Reiniciar Jogo (Zerar Tudo)</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '12px' }}>
              Apaga TODO MUNDO e zera tudo (jogadores, saldos, transações, imóveis, empréstimos, cartões, investimentos e rodadas) para começar do zero.
            </p>
            <button
              className="btn-primary"
              style={{ background: 'var(--danger)', width: '100%' }}
              onClick={handleResetGame}
            >🔄 Reiniciar Jogo e Começar do Zero</button>
          </div>
        </div>
      )}

      {activeTab === 'emprestimos' && (
        <div className="glass">
          <h3><HandCoins size={20} style={{ verticalAlign: 'middle' }}/> Empréstimos dos Jogadores</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '16px' }}>
            Os empréstimos são liberados automaticamente (até 50% do saldo, juros de 50%, pagos em 6 rodadas).
            Aqui você acompanha todas as dívidas ativas dos jogadores.
          </p>
          {loans.length === 0
            ? <p style={{ color: 'var(--text-muted)' }}>Nenhum empréstimo ativo no momento.</p>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {loans.map(l => (
                  <div key={l.id} style={{ padding: '14px', border: '1px solid #fecaca', borderRadius: '10px', background: '#fff5f5' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', marginBottom: '6px' }}>
                      <span>{l.username}</span>
                      <span>M$ {l.amount.toLocaleString('pt-BR')}</span>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                      Devolve: <strong style={{ color: 'var(--danger)' }}>M$ {l.totalToPay.toLocaleString('pt-BR')}</strong>
                      {' · '}Rodadas restantes: <strong style={{ color: l.roundsLeft <= 2 ? 'var(--danger)' : '#d97706' }}>{l.roundsLeft}</strong>
                    </div>
                  </div>
                ))}
              </div>
          }
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '16px' }}>
            ⏱️ Ao avançar a rodada, o total devido dos empréstimos vencidos é descontado automaticamente do jogador.
          </p>
        </div>
      )}

      {activeTab === 'extrato' && (
        <div className="glass">
          <h3><ScrollText size={20} style={{ verticalAlign: 'middle' }}/> Extrato de Transações</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {history.map(tx => (
              <div key={tx.id} style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: '600' }}>{tx.sender} ➔ {tx.receiver}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(tx.timestamp).toLocaleString('pt-BR')} | Status: {statusLabel(tx.status)}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ fontWeight: 'bold', fontSize: '18px' }}>M$ {tx.amount.toLocaleString('pt-BR')}</span>
                  {tx.status === 'completed' && (tx.receiver === 'Banco' || tx.receiver === 'Férias' || tx.receiver === 'admin') && (
                    <button className="btn-secondary" style={{ padding: '8px', background: '#fee2e2', color: 'var(--danger)' }} onClick={() => handleRefund(tx.id)}>Estornar</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'mercado' && (
        <div className="glass">
          <h3>Mercado de Imóveis</h3>

          {/* Pendentes de publicação */}
          {market.filter(p => p.status === 'pending_admin').length > 0 && (
            <>
              <h4 style={{ color: '#b45309', borderBottom: '2px solid #fde68a', paddingBottom: '8px' }}>⏳ Aguardando Aprovação de Publicação</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                {market.filter(p => p.status === 'pending_admin').map(p => (
                  <div key={p.id} style={{ padding: '16px', border: '2px solid #fde68a', borderRadius: '8px', background: '#fff9e6' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{p.description}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 0 8px' }}>
                      {p.numHouses > 0 ? `${p.numHouses} casa(s)/hotel` : 'Terreno'} · Vendedor: {p.sellerName}
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <span>Valor pedido: <strong>M$ {p.askingPrice.toLocaleString('pt-BR')}</strong></span><br/>
                      <span style={{ color: 'var(--primary)' }}>Oferta do banco (50%): <strong>M$ {p.bankOffer.toLocaleString('pt-BR')}</strong></span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn-primary" style={{ flex: 1 }} onClick={() => { socket.emit('approve_listing', p.id); showMessage('Anúncio publicado!'); }}>Aprovar Publicação</button>
                      <button className="btn-secondary" style={{ flex: 1, color: 'var(--danger)' }} onClick={() => { socket.emit('cancel_listing', p.id); showMessage('Anúncio recusado.'); }}>Recusar</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Imóveis Publicados (ativos) */}
          {market.filter(p => p.status === 'active').length > 0 && (
            <>
              <h4 style={{ color: '#166534', borderBottom: '2px solid #bbf7d0', paddingBottom: '8px' }}>✅ Publicados - Visível para Todos</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {market.filter(p => p.status === 'active').map(p => (
                  <div key={p.id} style={{ padding: '16px', border: '1px solid #bbf7d0', borderRadius: '8px', background: '#f0fdf4' }}>
                    <div style={{ fontWeight: 'bold' }}>{p.description}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 0 8px' }}>
                      {p.numHouses > 0 ? `${p.numHouses} casa(s)/hotel` : 'Terreno'} · Vendedor: {p.sellerName}
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <span>Valor pedido: <strong>M$ {p.askingPrice.toLocaleString('pt-BR')}</strong></span><br/>
                      <span style={{ color: 'var(--primary)' }}>Oferta do banco (50%): <strong>M$ {p.bankOffer.toLocaleString('pt-BR')}</strong></span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn-primary" style={{ flex: 1 }} onClick={() => { socket.emit('approve_bank_purchase', p.id); showMessage('Venda ao banco aprovada!'); }}>Aprovar Venda ao Banco</button>
                      <button className="btn-secondary" style={{ flex: 1, color: 'var(--danger)' }} onClick={() => { socket.emit('cancel_listing', p.id); showMessage('Anúncio removido.'); }}>Remover Anúncio</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {market.length === 0 && <p style={{ color: 'var(--text-muted)' }}>Nenhum imóvel no momento.</p>}

          {/* Histórico de Vendas */}
          <h4 style={{ color: '#3730a3', borderBottom: '2px solid #c7d2fe', paddingBottom: '8px', marginTop: '28px' }}>🕐 Histórico de Vendas</h4>
          {salesHistory.length === 0
            ? <p style={{ color: 'var(--text-muted)' }}>Nenhuma venda realizada ainda.</p>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {salesHistory.map(p => (
                  <div key={p.id} style={{ padding: '14px', border: '1px solid #bbf7d0', borderRadius: '10px', background: '#f0fdf4' }}>
                    <div style={{ fontWeight: 'bold' }}>{p.description}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '6px 0' }}>
                      {p.numHouses > 0 ? `${p.numHouses} casa(s)/hotel` : 'Terreno'} · Vendeu: <strong>{p.sellerName}</strong> · Comprou: <strong>{p.buyerName || 'Banco'}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 'bold', fontSize: '16px', color: 'var(--primary)' }}>M$ {p.soldPrice.toLocaleString('pt-BR')}</span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>🕐 {new Date(p.soldAt).toLocaleString('pt-BR')}</span>
                    </div>
                  </div>
                ))}
              </div>
          }
        </div>
      )}

      {activeTab === 'cartoes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Solicitações de uso pendentes */}
          <div className="glass" style={{ border: cardRequests.length > 0 ? '2px solid #fde68a' : '1px solid #e2e8f0', background: cardRequests.length > 0 ? '#fff9e6' : 'white' }}>
            <h3 style={{ color: '#92400e' }}><Clock size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }}/> Autorizar Uso de Cartão</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '14px' }}>
              Quando um jogador pedir para usar um cartão, autorize ou negue aqui para controlar a partida.
            </p>
            {cardRequests.length === 0
              ? <p style={{ color: 'var(--text-muted)' }}>Nenhuma solicitação de uso pendente.</p>
              : <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {cardRequests.map(r => (
                    <div key={r.id} style={{ padding: '12px', border: '1px solid #fde68a', borderRadius: '10px', background: 'white' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={`${import.meta.env.BASE_URL}cards/${r.image}`} alt={r.cardName} style={{ width: '72px', height: '52px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 'bold' }}>{r.username} quer usar <span style={{ color: 'var(--primary)' }}>{r.cardName}</span></div>
                          {r.receiverName && (
                            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                              {r.amount
                                ? <>Pagando para: <strong>{r.receiverName}</strong> · M$ {Number(r.amount).toLocaleString('pt-BR')}</>
                                : <>Mandando <strong>{r.receiverName}</strong> para a cadeia ⛓️</>}
                            </div>
                          )}
                          {!r.receiverName && r.amount && (
                            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                              Isentando imposto de M$ {Number(r.amount).toLocaleString('pt-BR')} (Banco paga)
                            </div>
                          )}
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>🕐 {new Date(r.createdAt).toLocaleString('pt-BR')}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                        <button className="btn-primary" style={{ flex: 1, background: '#16a34a' }} onClick={() => handleApproveCardUse(r.id, true)}>
                          <Check size={16} style={{ verticalAlign: 'middle' }}/> Autorizar
                        </button>
                        <button className="btn-secondary" style={{ flex: 1, color: 'var(--danger)', background: '#fee2e2' }} onClick={() => handleApproveCardUse(r.id, false)}>
                          <X size={16} style={{ verticalAlign: 'middle' }}/> Negar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
            }
          </div>

          {/* Mercado de Cartões */}
          <div className="glass">
            <h3><CreditCard size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }}/> Mercado de Cartões</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '14px' }}>
              Cada cartão tem apenas 1 unidade. Veja quem já comprou cada um.
            </p>
            {specialCards.length === 0
              ? <p style={{ color: 'var(--text-muted)' }}>Nenhum cartão cadastrado.</p>
              : <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {specialCards.map(c => (
                    <div key={c.id} style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '10px', background: 'white' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={`${import.meta.env.BASE_URL}cards/${c.image}`} alt={c.name} style={{ width: '96px', height: '68px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 'bold' }}>{c.name} <span style={{ color: 'var(--primary)' }}>M$ {c.price.toLocaleString('pt-BR')}</span></div>
                          <div style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 0' }}>{c.description}</div>
                          <div style={{ fontSize: '12px', fontWeight: '600' }}>
                            {c.ownerName
                              ? <span style={{ color: '#166534' }}>👤 Dono: {c.ownerName}{c.maxUses > 0 ? ` · Uso: ${c.usesUsed}/${c.maxUses}` : ''}</span>
                              : <span style={{ color: '#92400e' }}>Disponível para compra</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
            }
          </div>
        </div>
      )}

      {activeTab === 'investimentos' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Pedidos de compra de companhia */}
          <div className="glass">
            <h3>🏢 Pedidos de Compra de Companhia ({investmentsData.requests?.length || 0})</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '12px' }}>
              Apenas o Admin pode transferir a compra de uma companhia para um jogador.
            </p>
            {(!investmentsData.requests || investmentsData.requests.length === 0) ? (
              <p style={{ color: 'var(--text-muted)' }}>Nenhum pedido pendente no momento.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {investmentsData.requests.map((r) => (
                  <div key={r.id} style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '10px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontWeight: 'bold' }}>{r.emoji} {r.companyName}</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                        Jogador: <strong>{r.username}</strong> • Preço sugerido: <strong>M$ {Number(r.companyPrice).toLocaleString('pt-BR')}</strong>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        className="btn-primary"
                        style={{ width: 'auto', padding: '8px 14px', background: '#16a34a' }}
                        onClick={() => {
                          socket.emit('transfer_company', {
                            companyId: r.companyId,
                            buyerId: r.userId,
                            price: Number(r.companyPrice),
                            requestId: r.id,
                          });
                          showMessage(`${r.companyName} transferida para ${r.username}!`);
                        }}
                      >
                        <Check size={16} style={{ verticalAlign: 'middle' }} /> Transferir (M$ {Number(r.companyPrice).toLocaleString('pt-BR')})
                      </button>
                      <button
                        className="btn-secondary"
                        style={{ width: 'auto', padding: '8px 14px', color: 'var(--danger)', background: '#fee2e2' }}
                        onClick={() => {
                          socket.emit('deny_company_request', { requestId: r.id });
                          showMessage('Pedido negado.');
                        }}
                      >
                        <X size={16} style={{ verticalAlign: 'middle' }} /> Negar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Gestão das 6 Companhias */}
          <div className="glass">
            <h3>📈 Companhias da Bolsa (Rodada {investmentsData.round || 0})</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '14px' }}>
              Ao clicar em <strong>Avançar Rodada</strong>, os rendimentos são pagos automaticamente e os valores das cotas sobem ou descem conforme a procura.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {(investmentsData.companies || []).map((comp) => {
                const selectedBuyer = transferBuyer[comp.id] || '';
                const priceText =
                  transferPrice[comp.id] !== undefined
                    ? transferPrice[comp.id]
                    : Number(comp.companyPrice).toLocaleString('pt-BR');
                return (
                  <div key={comp.id} style={{ padding: '14px', border: comp.investigation?.status === 'open' ? '2px solid #dc2626' : '1px solid #e2e8f0', borderRadius: '12px', background: 'white' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{comp.emoji} {comp.name}</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                          Dono: <strong>{comp.ownerName || 'Banco (Livre)'}</strong> • Cotas vendidas: <strong>{comp.totalShares || 0}</strong> ({comp.investors?.length || 0} investidores)
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', fontSize: '13px' }}>
                        <div>Cota: <strong>M$ {Number(comp.sharePrice).toLocaleString('pt-BR')}</strong></div>
                        <div>Mercado: <strong>M$ {Number(comp.marketYield).toLocaleString('pt-BR')}</strong> • Pago: <strong style={{ color: 'var(--success)' }}>M$ {Number(comp.effectiveYield).toLocaleString('pt-BR')}</strong></div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px', fontSize: '12px', padding: '8px', background: '#f8fafc', borderRadius: '8px' }}>
                      <span>🏦 Caixa: <strong>M$ {Number(comp.vaultBalance || 0).toLocaleString('pt-BR')}</strong></span>
                      <span style={{ color: (Number(comp.embezzledTotal || 0) + Number(comp.skimmedTotal || 0)) > 0 ? '#dc2626' : 'inherit' }}>
                        🕵️ Desviado: <strong>M$ {(Number(comp.embezzledTotal || 0) + Number(comp.skimmedTotal || 0)).toLocaleString('pt-BR')}</strong>
                      </span>
                      <span>🚨 Denúncias: <strong>{comp.reportsCount || 0}/{comp.nonOwnerInvestorsCount || 0} ({comp.reportPercent || 0}%)</strong></span>
                      {comp.investigation?.status === 'open' && (
                        <span style={{ color: '#dc2626', fontWeight: 'bold' }}>⚖️ INVESTIGAÇÃO ABERTA!</span>
                      )}
                    </div>

                    {/* Transferência direta pelo Admin */}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <select
                        className="input-field"
                        style={{ flex: '1 1 150px', marginBottom: 0 }}
                        value={selectedBuyer}
                        onChange={(e) => setTransferBuyer((prev) => ({ ...prev, [comp.id]: e.target.value }))}
                      >
                        <option value="">Transferir posse para...</option>
                        {users.filter(u => !u.isBankrupt).map((u) => (
                          <option key={u.id} value={u.id}>{u.username} (M$ {u.balance.toLocaleString('pt-BR')})</option>
                        ))}
                      </select>
                      <input
                        className="input-field"
                        type="text"
                        inputMode="numeric"
                        placeholder="Valor (0 = grátis)"
                        style={{ width: '150px', marginBottom: 0 }}
                        value={priceText}
                        onChange={(e) => setTransferPrice((prev) => ({ ...prev, [comp.id]: formatarNumero(e.target.value) }))}
                      />
                      <button
                        className="btn-primary"
                        style={{ width: 'auto', padding: '10px 14px', marginBottom: 0 }}
                        disabled={!selectedBuyer}
                        onClick={() => {
                          const valor = desformatarNumero(priceText);
                          socket.emit('transfer_company', {
                            companyId: comp.id,
                            buyerId: Number(selectedBuyer),
                            price: valor,
                          });
                          showMessage(`Posse da ${comp.name} transferida!`);
                          setTransferBuyer((prev) => ({ ...prev, [comp.id]: '' }));
                        }}
                      >
                        Transferir Posse
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
