import { useState } from 'react';
import { TrendingUp, TrendingDown, Minus, Building2, ShieldAlert, Wallet, Scale, Users } from 'lucide-react';

function formatarNumero(valor) {
  const num = String(valor).replace(/\D/g, '');
  if (!num) return '';
  return Number(num).toLocaleString('pt-BR');
}

function desformatarNumero(valor) {
  if (!valor) return 0;
  return Number(String(valor).replace(/\./g, '').replace(',', '.')) || 0;
}

function round1000(val) {
  return Math.max(1000, Math.round(Number(val) / 1000) * 1000);
}

export default function InvestmentsPanel({ user, socket, investmentsData }) {
  const [buyQty, setBuyQty] = useState({});
  const [withdrawQty, setWithdrawQty] = useState({});
  const [yieldInputs, setYieldInputs] = useState({});
  const [embezzleInputs, setEmbezzleInputs] = useState({});

  const uid = Number(user.id);
  const companies = investmentsData?.companies || [];
  const currentRound = Number(investmentsData?.round || 0);
  const pendingRequests = investmentsData?.requests || [];

  const myPositions = companies
    .map((c) => {
      const pos = (c.investors || []).find((i) => Number(i.userId) === uid);
      return pos ? { company: c, pos } : null;
    })
    .filter(Boolean);

  const totalMyInvested = myPositions.reduce((acc, x) => acc + Number(x.pos.totalInvested || 0), 0);
  const totalMyReturnPerRound = myPositions.reduce((acc, x) => acc + Number(x.pos.expectedReturnPerRound || 0), 0);

  const myOpenInvestigations = companies.filter(
    (c) => Number(c.ownerId) === uid && c.investigation && c.investigation.status === 'open'
  );

  const handleBuy = (companyId) => {
    const qty = Math.max(1, parseInt(buyQty[companyId] || '1', 10) || 1);
    socket.emit('buy_shares', { userId: uid, companyId, quantity: qty });
    setBuyQty((prev) => ({ ...prev, [companyId]: '1' }));
  };

  const handleWithdraw = (companyId, maxShares) => {
    const qty = Math.min(maxShares, Math.max(1, parseInt(withdrawQty[companyId] || String(maxShares), 10) || maxShares));
    socket.emit('withdraw_shares', { userId: uid, companyId, quantity: qty });
    setWithdrawQty((prev) => ({ ...prev, [companyId]: '' }));
  };

  const handleSetYield = (company) => {
    const raw = yieldInputs[company.id];
    const val = raw === undefined || raw === '' ? Number(company.ownerYield) : desformatarNumero(raw);
    socket.emit('set_company_yield', { userId: uid, companyId: company.id, newYield: val });
  };

  const handleEmbezzle = (company, takeAll = false) => {
    const amount = takeAll ? Number(company.vaultBalance) : desformatarNumero(embezzleInputs[company.id]);
    if (!amount || amount <= 0) return;
    if (
      !confirm(
        `⚠️ ATENÇÃO (CRIME): Você está prestes a sacar M$ ${amount.toLocaleString('pt-BR')} do caixa dos investidores da ${company.name} para o seu bolso.\n\nSe 70% dos investidores denunciarem, você será investigado e multado! Continuar?`
      )
    ) {
      return;
    }
    socket.emit('embezzle_company', { userId: uid, companyId: company.id, amount });
    setEmbezzleInputs((prev) => ({ ...prev, [company.id]: '' }));
  };

  const handlePayInvestigation = (company, mode) => {
    const stolen = Number(company.investigation?.stolenAmount || 0);
    const ret = mode === 'full' ? stolen : round1000(stolen * 0.5);
    const fine = mode === 'full' ? round1000(stolen * 0.05) : round1000(stolen * 0.25);
    const total = ret + fine;
    const label =
      mode === 'full'
        ? `devolver 100% (M$ ${ret.toLocaleString('pt-BR')}) + multa de 5% (M$ ${fine.toLocaleString('pt-BR')}) = M$ ${total.toLocaleString('pt-BR')}`
        : `devolver 50% (M$ ${ret.toLocaleString('pt-BR')}) + multa de 25% (M$ ${fine.toLocaleString('pt-BR')}) = M$ ${total.toLocaleString('pt-BR')}`;
    if (!confirm(`Confirmar acordo judicial na ${company.name}:\n${label}?`)) return;
    socket.emit('pay_investigation_fine', { userId: uid, companyId: company.id, mode });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Resumo da carteira */}
      <div className="glass" style={{ background: 'linear-gradient(135deg, #1e1b4b, #312e81)', color: 'white' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ margin: 0, color: 'white' }}>📈 Bolsa de Investimentos</h3>
            <p style={{ margin: '4px 0 0', opacity: 0.85, fontSize: '13px' }}>
              Rodada atual: <strong>{currentRound}</strong> • Saque de cotas liberado a cada <strong>3 rodadas</strong>
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Seu total investido</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold' }}>M$ {totalMyInvested.toLocaleString('pt-BR')}</div>
            <div style={{ fontSize: '12px', color: '#86efac' }}>
              Retorno estimado: +M$ {totalMyReturnPerRound.toLocaleString('pt-BR')}/rodada
            </div>
          </div>
        </div>
      </div>

      {/* Intimação Judicial se o jogador for dono investigado */}
      {myOpenInvestigations.map((comp) => {
        const stolen = Number(comp.investigation.stolenAmount || 0);
        const halfRet = round1000(stolen * 0.5);
        const halfFine = round1000(stolen * 0.25);
        const fullFine = round1000(stolen * 0.05);
        return (
          <div
            key={`inv_${comp.id}`}
            className="glass"
            style={{ border: '2px solid #dc2626', background: '#fef2f2' }}
          >
            <h3 style={{ margin: '0 0 8px', color: '#991b1b', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Scale size={20} /> 🚨 INVESTIGAÇÃO ABERTA: {comp.emoji} {comp.name}
            </h3>
            <p style={{ margin: '0 0 12px', color: '#7f1d1d', fontSize: '14px' }}>
              Mais de 70% dos investidores denunciaram e você foi descoberto! Valor desviado do caixa:{' '}
              <strong>M$ {stolen.toLocaleString('pt-BR')}</strong>. Escolha como quitar a intimação:
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                className="btn-primary"
                style={{ background: '#dc2626', flex: '1 1 220px' }}
                onClick={() => handlePayInvestigation(comp, 'half')}
              >
                Pagar 50% (M$ {halfRet.toLocaleString('pt-BR')}) + Multa 25% (M$ {halfFine.toLocaleString('pt-BR')})
              </button>
              <button
                className="btn-primary"
                style={{ background: '#047857', flex: '1 1 220px' }}
                onClick={() => handlePayInvestigation(comp, 'full')}
              >
                Pagar 100% (M$ {stolen.toLocaleString('pt-BR')}) + Multa 5% (M$ {fullFine.toLocaleString('pt-BR')})
              </button>
            </div>
          </div>
        );
      })}

      {/* Lista das 6 Companhias */}
      {companies.map((comp) => {
        const isOwner = Number(comp.ownerId) === uid;
        const myPos = (comp.investors || []).find((i) => Number(i.userId) === uid);
        const alreadyReported = (comp.reportIds || []).includes(String(uid));
        const hasPendingRequest = pendingRequests.some(
          (r) => Number(r.companyId) === Number(comp.id) && Number(r.userId) === uid
        );
        const qty = Math.max(1, parseInt(buyQty[comp.id] || '1', 10) || 1);
        const totalCost = qty * Number(comp.sharePrice);

        const trendBadge =
          comp.trend === 'up'
            ? { label: 'Em alta', color: '#166534', bg: '#dcfce7', icon: <TrendingUp size={14} /> }
            : comp.trend === 'down'
            ? { label: 'Em queda', color: '#991b1b', bg: '#fee2e2', icon: <TrendingDown size={14} /> }
            : { label: 'Estável', color: '#475569', bg: '#f1f5f9', icon: <Minus size={14} /> };

        const draftYield =
          yieldInputs[comp.id] !== undefined ? desformatarNumero(yieldInputs[comp.id]) : Number(comp.ownerYield);
        const draftSkimPerShare = Math.max(0, Number(comp.marketYield) - draftYield);
        const draftSkimTotal = draftSkimPerShare * Number(comp.totalShares || 0);

        return (
          <div
            key={comp.id}
            className="glass"
            style={{
              border: isOwner ? '2px solid #7c3aed' : comp.investigation?.status === 'open' ? '2px solid #dc2626' : '1px solid #e2e8f0',
            }}
          >
            {/* Cabeçalho da companhia */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span>{comp.emoji} {comp.name}</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '12px',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      background: trendBadge.bg,
                      color: trendBadge.color,
                      fontWeight: 'bold',
                    }}
                  >
                    {trendBadge.icon} {trendBadge.label}
                  </span>
                  {isOwner && (
                    <span style={{ fontSize: '12px', padding: '2px 8px', borderRadius: '999px', background: '#ede9fe', color: '#6d28d9', fontWeight: 'bold' }}>
                      👑 Sua Companhia
                    </span>
                  )}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>{comp.description}</p>
              </div>
              <div style={{ textAlign: 'right', fontSize: '13px' }}>
                <div style={{ color: 'var(--text-muted)' }}>
                  Administração: <strong>{comp.ownerName ? `👤 ${comp.ownerName}` : '🏦 Banco (Livre)'}</strong>
                </div>
                <div style={{ color: 'var(--text-muted)' }}>
                  Cotas vendidas: <strong>{comp.totalShares || 0}</strong> ({(comp.investors || []).length} investidor{(comp.investors || []).length === 1 ? '' : 'es'})
                </div>
              </div>
            </div>

            {/* Métricas de cota e retorno */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '10px',
                marginTop: '12px',
                padding: '10px',
                background: '#f8fafc',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
              }}
            >
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Valor da Cota</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold' }}>M$ {Number(comp.sharePrice).toLocaleString('pt-BR')}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Retorno / Rodada ({qty} cota{qty > 1 ? 's' : ''})</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: 'var(--success)' }}>
                  +M$ {(qty * Number(comp.marketYield)).toLocaleString('pt-BR')}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  M$ {Number(comp.marketYield).toLocaleString('pt-BR')} por cota
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Compras nesta rodada</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: Number(comp.roundPurchases) > 0 ? '#16a34a' : '#64748b' }}>
                  {comp.roundPurchases || 0} cota(s)
                </div>
              </div>
            </div>

            {/* Alerta se investigação estiver aberta */}
            {comp.investigation?.status === 'open' && (
              <div style={{ marginTop: '10px', padding: '10px', borderRadius: '8px', background: '#fee2e2', color: '#991b1b', fontSize: '13px', fontWeight: '600' }}>
                ⚖️ Investigação aberta! {comp.ownerName} desviou M$ {Number(comp.investigation.stolenAmount).toLocaleString('pt-BR')} do caixa e foi intimado a devolver com multa.
              </div>
            )}

            {/* Comprar Cotas */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '12px', flexWrap: 'wrap' }}>
              <input
                className="input-field"
                type="number"
                min="1"
                style={{ width: '90px', marginBottom: 0 }}
                value={buyQty[comp.id] ?? '1'}
                onChange={(e) => setBuyQty((prev) => ({ ...prev, [comp.id]: e.target.value }))}
              />
              <button
                className="btn-primary"
                style={{ flex: '1 1 180px', marginBottom: 0 }}
                onClick={() => handleBuy(comp.id)}
              >
                Comprar {qty} cota{qty > 1 ? 's' : ''} (M$ {totalCost.toLocaleString('pt-BR')})
              </button>

              {!comp.ownerId && (
                <button
                  className="btn-secondary"
                  style={{ width: 'auto', padding: '10px 14px', marginBottom: 0 }}
                  disabled={hasPendingRequest}
                  onClick={() => socket.emit('request_buy_company', { userId: uid, companyId: comp.id })}
                >
                  <Building2 size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                  {hasPendingRequest
                    ? 'Pedido enviado ao Admin'
                    : `Pedir compra (M$ ${Number(comp.companyPrice).toLocaleString('pt-BR')})`}
                </button>
              )}
            </div>

            {/* Posição do Investidor (Saque a cada 3 rodadas + Denúncia) */}
            {myPos && (
              <div
                style={{
                  marginTop: '12px',
                  padding: '12px',
                  borderRadius: '10px',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                  <div style={{ fontWeight: 'bold', color: '#166534' }}>
                    💼 Suas cotas: {myPos.shares} (Investido: M$ {Number(myPos.totalInvested).toLocaleString('pt-BR')})
                  </div>
                  <div style={{ fontSize: '13px', color: '#15803d', fontWeight: '600' }}>
                    Retorno previsto ({myPos.shares} cota{myPos.shares > 1 ? 's' : ''}): +M$ {Number(myPos.expectedReturnPerRound).toLocaleString('pt-BR')}/rodada
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    className="input-field"
                    type="number"
                    min="1"
                    max={myPos.shares}
                    placeholder={`Qtd (máx ${myPos.shares})`}
                    style={{ width: '130px', marginBottom: 0, background: 'white' }}
                    value={withdrawQty[comp.id] ?? ''}
                    onChange={(e) => setWithdrawQty((prev) => ({ ...prev, [comp.id]: e.target.value }))}
                  />
                  <button
                    className="btn-secondary"
                    style={{
                      width: 'auto',
                      padding: '10px 14px',
                      marginBottom: 0,
                      background: myPos.roundsUntilWithdraw === 0 ? '#16a34a' : '#e2e8f0',
                      color: myPos.roundsUntilWithdraw === 0 ? 'white' : '#475569',
                    }}
                    disabled={myPos.roundsUntilWithdraw > 0}
                    onClick={() => handleWithdraw(comp.id, myPos.shares)}
                  >
                    <Wallet size={15} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                    {myPos.roundsUntilWithdraw > 0
                      ? `Saque em ${myPos.roundsUntilWithdraw} rodada${myPos.roundsUntilWithdraw > 1 ? 's' : ''}`
                      : 'Resgatar / Sacar'}
                  </button>

                  {comp.ownerId && !isOwner && (
                    <button
                      className="btn-secondary"
                      style={{
                        width: 'auto',
                        padding: '10px 14px',
                        marginBottom: 0,
                        background: alreadyReported ? '#fecaca' : '#dc2626',
                        color: alreadyReported ? '#991b1b' : 'white',
                      }}
                      disabled={alreadyReported || comp.investigation?.status === 'open'}
                      onClick={() => socket.emit('report_company', { userId: uid, companyId: comp.id })}
                    >
                      <ShieldAlert size={15} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                      {alreadyReported
                        ? `Denunciado (${comp.reportPercent}%)`
                        : `Denunciar (${comp.reportsCount}/${comp.nonOwnerInvestorsCount} • ${comp.reportPercent}%)`}
                    </button>
                  )}
                </div>
                {comp.ownerId && !isOwner && (
                  <div style={{ marginTop: '6px', fontSize: '12px', color: '#475569' }}>
                    Denúncias: <strong>{comp.reportPercent}%</strong> (com <strong>70%</strong> abre investigação contra {comp.ownerName})
                  </div>
                )}
              </div>
            )}

            {/* PAINEL DO DONO DA COMPANHIA */}
            {isOwner && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '14px',
                  borderRadius: '12px',
                  background: '#faf5ff',
                  border: '2px solid #c4b5fd',
                }}
              >
                <h4 style={{ margin: '0 0 10px', color: '#5b21b6' }}>👑 Painel do Dono — {comp.name}</h4>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', marginBottom: '12px' }}>
                  <div style={{ background: 'white', padding: '10px', borderRadius: '8px', border: '1px solid #e9d5ff' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Caixa dos Investidores</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#5b21b6' }}>
                      M$ {Number(comp.vaultBalance || 0).toLocaleString('pt-BR')}
                    </div>
                  </div>
                  <div style={{ background: 'white', padding: '10px', borderRadius: '8px', border: '1px solid #e9d5ff' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Rentabilidade de Mercado</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#047857' }}>
                      M$ {Number(comp.marketYield).toLocaleString('pt-BR')}/cota
                    </div>
                  </div>
                  <div style={{ background: 'white', padding: '10px', borderRadius: '8px', border: '1px solid #e9d5ff' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Seu Lucro Retido / Rodada</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#b45309' }}>
                      +M$ {Number(comp.ownerSkimPerRound || 0).toLocaleString('pt-BR')}
                    </div>
                  </div>
                </div>

                {/* Controle de Rentabilidade */}
                <div style={{ background: 'white', padding: '10px', borderRadius: '8px', border: '1px solid #e9d5ff', marginBottom: '10px' }}>
                  <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                    ⚙️ Controlar Rentabilidade Repassada (máx. M$ {Number(comp.marketYield).toLocaleString('pt-BR')})
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                      className="input-field"
                      type="text"
                      inputMode="numeric"
                      style={{ flex: '1 1 160px', marginBottom: 0 }}
                      placeholder={`Ex: ${Number(comp.ownerYield).toLocaleString('pt-BR')}`}
                      value={
                        yieldInputs[comp.id] !== undefined
                          ? yieldInputs[comp.id]
                          : Number(comp.ownerYield).toLocaleString('pt-BR')
                      }
                      onChange={(e) => setYieldInputs((prev) => ({ ...prev, [comp.id]: formatarNumero(e.target.value) }))}
                    />
                    <button
                      className="btn-primary"
                      style={{ width: 'auto', padding: '10px 16px', marginBottom: 0 }}
                      onClick={() => handleSetYield(comp)}
                    >
                      Salvar Rentabilidade
                    </button>
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b21a8', marginTop: '6px' }}>
                    Investidores recebem <strong>M$ {draftYield.toLocaleString('pt-BR')}/cota</strong> • A diferença (
                    <strong>M$ {draftSkimPerShare.toLocaleString('pt-BR')}/cota</strong> ={' '}
                    <strong>M$ {draftSkimTotal.toLocaleString('pt-BR')}/rodada</strong>) vai pro seu bolso!
                  </div>
                </div>

                {/* Lista de quem investiu */}
                <div style={{ background: 'white', padding: '10px', borderRadius: '8px', border: '1px solid #e9d5ff', marginBottom: '10px' }}>
                  <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Users size={15} /> Investidores nesta Companhia ({(comp.investors || []).length})
                  </div>
                  {(comp.investors || []).length === 0 ? (
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Nenhum investidor comprou cotas ainda.</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {comp.investors.map((inv) => (
                        <div
                          key={inv.userId}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '13px',
                            padding: '6px 8px',
                            background: '#f8fafc',
                            borderRadius: '6px',
                          }}
                        >
                          <span>
                            <strong>{inv.username}</strong> — {inv.shares} cota{inv.shares > 1 ? 's' : ''} (pagou M${' '}
                            {Number(inv.totalInvested).toLocaleString('pt-BR')})
                          </span>
                          <span style={{ color: '#047857', fontWeight: '600', textAlign: 'right' }}>
                            Recebe M$ {Number(inv.actualReturnPerRound).toLocaleString('pt-BR')}/rodada
                            {Number(inv.ownerSkimFromInvestor) > 0 && (
                              <span style={{ color: '#b45309', display: 'block', fontSize: '11px' }}>
                                (anunciado M$ {Number(inv.expectedReturnPerRound).toLocaleString('pt-BR')} • você embolsa +M$ {Number(inv.ownerSkimFromInvestor).toLocaleString('pt-BR')})
                              </span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Saque Ilegal (CRIME) */}
                <div style={{ background: '#fef2f2', padding: '10px', borderRadius: '8px', border: '1px solid #fecaca' }}>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#991b1b', marginBottom: '6px' }}>
                    🕵️ Sacar Dinheiro dos Investidores (CRIME)
                  </div>
                  <div style={{ fontSize: '12px', color: '#7f1d1d', marginBottom: '8px' }}>
                    Você pode pegar o caixa investido (M$ {Number(comp.vaultBalance || 0).toLocaleString('pt-BR')}) para o seu bolso.
                    Investidores não conseguirão sacar e, se <strong>70%</strong> denunciarem, você será descoberto e multado!
                    {Number(comp.embezzledTotal) > 0 && (
                      <span>
                        {' '}
                        • Já desviado: <strong>M$ {Number(comp.embezzledTotal).toLocaleString('pt-BR')}</strong>
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <input
                      className="input-field"
                      type="text"
                      inputMode="numeric"
                      placeholder="Valor para sacar (múlt. 1.000)"
                      style={{ flex: '1 1 160px', marginBottom: 0, background: 'white' }}
                      value={embezzleInputs[comp.id] ?? ''}
                      onChange={(e) => setEmbezzleInputs((prev) => ({ ...prev, [comp.id]: formatarNumero(e.target.value) }))}
                    />
                    <button
                      className="btn-primary"
                      style={{ width: 'auto', padding: '10px 14px', background: '#b91c1c', marginBottom: 0 }}
                      disabled={Number(comp.vaultBalance || 0) <= 0}
                      onClick={() => handleEmbezzle(comp, false)}
                    >
                      Sacar Valor
                    </button>
                    <button
                      className="btn-primary"
                      style={{ width: 'auto', padding: '10px 14px', background: '#7f1d1d', marginBottom: 0 }}
                      disabled={Number(comp.vaultBalance || 0) <= 0}
                      onClick={() => handleEmbezzle(comp, true)}
                    >
                      Sacar Tudo
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
