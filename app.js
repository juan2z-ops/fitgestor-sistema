const KEY = 'fitgestor_v1';
const TOLERANCE_DAYS = 5; // RN03: tolerância de 5 dias após o vencimento

const seed = {
  students: [
    { id: 1, name: 'Mariana Costa', email: 'mariana@email.com', phone: '(41) 99999-1111', plan: 'Mensal', due: '2026-11-20', status: 'Ativo' },
    { id: 2, name: 'Pedro Almeida', email: 'pedro@email.com', phone: '(41) 99999-2222', plan: 'Trimestral', due: '2026-11-10', status: 'Inadimplente' },
    { id: 3, name: 'Camila Souza', email: 'camila@email.com', phone: '(41) 99999-3333', plan: 'Anual', due: '2026-12-05', status: 'Ativo' }
  ],
  plans: [
    { id: 1, name: 'Mensal', duration: '1 mês', price: 99.90 },
    { id: 2, name: 'Trimestral', duration: '3 meses', price: 269.90 },
    { id: 3, name: 'Anual', duration: '12 meses', price: 899.90 }
  ],
  payments: [
    { id: 1, studentId: 1, amount: 99.90, due: '2026-11-20', paid: false, method: 'Pix' },
    { id: 2, studentId: 2, amount: 269.90, due: '2026-11-10', paid: false, method: 'Cartão' },
    { id: 3, studentId: 3, amount: 899.90, due: '2026-11-05', paid: true, method: 'Pix' }
  ],
  checkins: [
    { id: 1, studentId: 1, date: new Date().toISOString().slice(0, 10), time: '08:15' }
  ],
  workouts: [
    { id: 1, studentId: 1, title: 'Treino A — membros superiores', details: 'Supino 3x12; Remada 3x12; Desenvolvimento 3x10' }
  ]
};

let db = load(), current = 'dashboard';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || structuredClone(seed);
  } catch {
    return structuredClone(seed);
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(db));
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function daysOverdue(dueStr) {
  if (!dueStr) return 0;
  const due = new Date(dueStr + 'T00:00:00');
  const today = new Date(todayISO() + 'T00:00:00');
  return Math.floor((today - due) / (1000 * 60 * 60 * 24));
}

function money(n) {
  return Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function student(id) {
  return db.students.find(s => s.id === Number(id));
}

function toast(msg) {
  const el = document.querySelector('#toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2600);
}

function setView(view) {
  current = view;
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  document.querySelector('#page-title').textContent = ({
    dashboard: 'Visão geral',
    students: 'Alunos',
    plans: 'Planos',
    payments: 'Mensalidades',
    checkin: 'Check-in',
    workouts: 'Fichas de treino',
    reports: 'Relatórios'
  })[view];
  render();
}

document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));

function render() {
  const app = document.querySelector('#app');
  if (current === 'dashboard') app.innerHTML = dashboard();
  if (current === 'students') app.innerHTML = studentsView();
  if (current === 'plans') app.innerHTML = plansView();
  if (current === 'payments') app.innerHTML = paymentsView();
  if (current === 'checkin') app.innerHTML = checkinView();
  if (current === 'workouts') app.innerHTML = workoutsView();
  if (current === 'reports') app.innerHTML = reportsView();
  bindView();
}

function dashboard() {
  const active = db.students.filter(s => s.status === 'Ativo').length;
  const late = db.students.filter(s => s.status === 'Inadimplente').length;
  const paid = db.payments.filter(p => p.paid).reduce((a, p) => a + Number(p.amount), 0);
  const pending = db.payments.filter(p => !p.paid).reduce((a, p) => a + Number(p.amount), 0);
  const todayCount = db.checkins.filter(c => c.date === todayISO()).length;

  return `<div class="notice">Ambiente demonstrativo: os registros de exemplo podem ser editados. Os dados ficam salvos somente neste navegador.</div>
  <div class="cards">
    <div class="card"><span class="metric-icon">♙</span><div class="metric-label">Alunos cadastrados</div><div class="metric">${db.students.length}</div><div class="metric-note">${active} ativos</div></div>
    <div class="card"><span class="metric-icon">!</span><div class="metric-label">Inadimplentes</div><div class="metric">${late}</div><div class="metric-note">Acompanhar vencimentos (&gt; 5 dias)</div></div>
    <div class="card"><span class="metric-icon">R$</span><div class="metric-label">Receita registrada</div><div class="metric">${money(paid)}</div><div class="metric-note">Pagamentos marcados como pagos</div></div>
    <div class="card"><span class="metric-icon">◷</span><div class="metric-label">Em aberto</div><div class="metric">${money(pending)}</div><div class="metric-note">Valores pendentes</div></div>
  </div>
  <div class="grid-two">
    <div class="panel"><div class="panel-head"><div><h2>Alunos recentes</h2><div class="panel-sub">Resumo de cadastros</div></div><button class="btn secondary" data-go="students">Ver alunos</button></div>${studentTable(db.students.slice(-5).reverse(), false)}</div>
    <div class="panel"><div class="panel-head"><div><h2>Ações rápidas</h2><div class="panel-sub">Atalhos administrativos</div></div></div><div class="quick-actions"><button class="btn primary" data-action="new-student">+ Cadastrar aluno</button><button class="btn secondary" data-go="payments">Ver mensalidades</button><button class="btn secondary" data-go="checkin">Registrar check-in</button></div><div style="height:18px"></div><h2>Resumo de acesso</h2><p class="panel-sub">${todayCount} check-in(s) registrado(s) hoje.</p></div>
  </div>`;
}

function studentTable(rows, actions = true) {
  if (!rows.length) return '<div class="empty">Nenhum aluno cadastrado.</div>';
  return `<div class="table-wrap"><table><thead><tr><th>Aluno</th><th>Plano</th><th>Vencimento</th><th>Status</th>${actions ? '<th>Ações</th>' : ''}</tr></thead><tbody>${rows.map(s => `<tr><td><strong>${esc(s.name)}</strong><br><small>${esc(s.email || '')}</small></td><td>${esc(s.plan || '—')}</td><td>${fmtDate(s.due)}</td><td><span class="pill ${s.status === 'Ativo' ? 'green' : 'red'}">${esc(s.status)}</span></td>${actions ? `<td><button class="btn secondary" data-edit-student="${s.id}">Editar</button> <button class="btn danger" data-del-student="${s.id}">Excluir</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}

function studentsView() {
  return `<div class="panel"><div class="toolbar"><input class="search" id="student-search" placeholder="Buscar aluno por nome ou e-mail"><button class="btn primary" data-action="new-student">+ Novo aluno</button></div><div id="student-table">${studentTable(db.students)}</div></div>`;
}

function plansView() {
  return `<div class="panel"><div class="panel-head"><div><h2>Planos disponíveis</h2><div class="panel-sub">Valores ilustrativos para demonstração</div></div><button class="btn primary" data-action="new-plan">+ Novo plano</button></div><div class="table-wrap"><table><thead><tr><th>Plano</th><th>Duração</th><th>Valor</th><th>Ações</th></tr></thead><tbody>${db.plans.map(p => `<tr><td><strong>${esc(p.name)}</strong></td><td>${esc(p.duration)}</td><td>${money(p.price)}</td><td><button class="btn danger" data-del-plan="${p.id}">Excluir</button></td></tr>`).join('')}</tbody></table></div></div>`;
}

function paymentsView() {
  return `<div class="panel"><div class="panel-head"><div><h2>Controle de mensalidades</h2><div class="panel-sub">Marque os pagamentos recebidos para atualizar a situação do aluno (tolerância de ${TOLERANCE_DAYS} dias — RN03).</div></div><button class="btn primary" data-action="new-payment">+ Lançar cobrança</button></div><div class="table-wrap"><table><thead><tr><th>Aluno</th><th>Valor</th><th>Vencimento</th><th>Meio</th><th>Situação</th><th>Ação</th></tr></thead><tbody>${db.payments.map(p => `<tr><td>${esc(student(p.studentId)?.name || 'Aluno removido')}</td><td>${money(p.amount)}</td><td>${fmtDate(p.due)}</td><td>${esc(p.method)}</td><td><span class="pill ${p.paid ? 'green' : 'amber'}">${p.paid ? 'Pago' : 'Pendente'}</span></td><td>${p.paid ? '—' : `<button class="btn primary" data-pay="${p.id}">Marcar pago</button>`}</td></tr>`).join('')}</tbody></table></div></div>`;
}

function checkinView() {
  return `<div class="grid-two"><div class="panel"><h2>Registrar entrada</h2><p class="panel-sub">Bloqueia inadimplentes (&gt; ${TOLERANCE_DAYS} dias) e permite no máximo 1 check-in por dia (RN06).</p><div class="field"><label>Selecionar aluno</label><select id="checkin-student"><option value="">Selecione</option>${db.students.map(s => `<option value="${s.id}">${esc(s.name)} — ${esc(s.status)}</option>`).join('')}</select></div><button class="btn primary" data-action="checkin">Validar e registrar check-in</button></div><div class="panel"><h2>Entradas recentes</h2><div class="panel-sub">Registros de acesso</div>${db.checkins.slice().reverse().slice(0, 8).map(c => `<p style="font-size:12px;border-bottom:1px solid var(--line);padding:8px 0">${esc(student(c.studentId)?.name || 'Aluno')} <span style="float:right;color:var(--muted)">${fmtDate(c.date)} ${c.time}</span></p>`).join('') || '<div class="empty">Nenhum check-in registrado.</div>'}</div></div>`;
}

function workoutsView() {
  return `<div class="panel"><div class="panel-head"><div><h2>Fichas de treino</h2><div class="panel-sub">Fichas cadastradas pelo instrutor para consulta do aluno.</div></div><button class="btn primary" data-action="new-workout">+ Nova ficha</button></div>${db.workouts.map(w => `<div style="padding:14px 0;border-bottom:1px solid var(--line)"><strong>${esc(student(w.studentId)?.name || 'Aluno')} — ${esc(w.title)}</strong><p class="panel-sub">${esc(w.details)}</p><button class="btn danger" data-del-workout="${w.id}">Excluir ficha</button></div>`).join('') || '<div class="empty">Nenhuma ficha cadastrada.</div>'}</div>`;
}

function reportsView() {
  const total = db.students.length;
  const active = db.students.filter(s => s.status === 'Ativo').length;
  const paid = db.payments.filter(p => p.paid).reduce((a, p) => a + Number(p.amount), 0);
  const pend = db.payments.filter(p => !p.paid).reduce((a, p) => a + Number(p.amount), 0);
  return `<div class="cards"><div class="card"><div class="metric-label">Total de alunos</div><div class="metric">${total}</div></div><div class="card"><div class="metric-label">Alunos ativos</div><div class="metric">${active}</div></div><div class="card"><div class="metric-label">Receita recebida</div><div class="metric">${money(paid)}</div></div><div class="card"><div class="metric-label">Receita pendente</div><div class="metric">${money(pend)}</div></div></div><div class="panel"><div class="panel-head"><h2>Indicadores financeiros</h2><button class="btn secondary" data-action="export">Exportar CSV</button></div><div class="bar-row"><span>Recebido</span><div class="bar"><i style="width:${paid + pend ? paid / (paid + pend) * 100 : 0}%"></i></div><strong>${money(paid)}</strong></div><div class="bar-row"><span>Pendente</span><div class="bar"><i style="width:${paid + pend ? pend / (paid + pend) * 100 : 0}%"></i></div><strong>${money(pend)}</strong></div><p class="panel-sub">Relatório calculado com base nos lançamentos registrados neste navegador.</p></div>`;
}

function bindStudentActions() {
  document.querySelectorAll('[data-edit-student]').forEach(b => {
    b.onclick = () => openStudent(Number(b.dataset.editStudent));
  });
  document.querySelectorAll('[data-del-student]').forEach(b => {
    b.onclick = () => {
      if (confirm('Excluir este aluno?')) {
        const id = Number(b.dataset.delStudent);
        db.students = db.students.filter(s => s.id !== id);
        save();
        render();
        toast('Aluno excluído.');
      }
    };
  });
}

function bindView() {
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => setView(b.dataset.go));
  document.querySelectorAll('[data-action]').forEach(b => b.onclick = () => action(b.dataset.action));
  bindStudentActions();

  document.querySelectorAll('[data-del-plan]').forEach(b => {
    b.onclick = () => {
      if (confirm('Excluir este plano?')) {
        db.plans = db.plans.filter(p => p.id !== Number(b.dataset.delPlan));
        save();
        render();
      }
    };
  });

  document.querySelectorAll('[data-pay]').forEach(b => {
    b.onclick = () => {
      const p = db.payments.find(x => x.id === Number(b.dataset.pay));
      if (!p) return;
      p.paid = true;
      // RN04: desbloqueio imediato se não houver outras mensalidades vencidas além da tolerância
      const s = student(p.studentId);
      if (s) {
        const stillOverdue = db.payments.some(x => x.studentId === s.id && !x.paid && daysOverdue(x.due) > TOLERANCE_DAYS);
        if (!stillOverdue) s.status = 'Ativo';
      }
      save();
      render();
      toast('Pagamento registrado e situação atualizada (RN04).');
    };
  });

  document.querySelectorAll('[data-del-workout]').forEach(b => {
    b.onclick = () => {
      db.workouts = db.workouts.filter(w => w.id !== Number(b.dataset.delWorkout));
      save();
      render();
      toast('Ficha removida.');
    };
  });

  const search = document.querySelector('#student-search');
  if (search) {
    search.oninput = () => {
      const q = search.value.toLowerCase();
      document.querySelector('#student-table').innerHTML = studentTable(
        db.students.filter(s => (s.name + ' ' + (s.email || '')).toLowerCase().includes(q))
      );
      bindStudentActions(); // Re-bind edit/delete after filtering
    };
  }
}

function action(a) {
  if (a === 'new-student') openStudent();
  if (a === 'new-plan') openPlan();
  if (a === 'new-payment') openPayment();
  if (a === 'new-workout') openWorkout();
  if (a === 'checkin') {
    const id = Number(document.querySelector('#checkin-student').value);
    const s = student(id);
    if (!s) return toast('Selecione um aluno.');
    if (s.status === 'Inadimplente') return toast('Acesso bloqueado: mensalidade pendente além da tolerância (RN03/RN04).');
    // RN06: máximo de 1 check-in por dia por aluno
    const today = todayISO();
    if (db.checkins.some(c => c.studentId === id && c.date === today)) {
      return toast('Entrada já registrada hoje para este aluno (RN06).');
    }
    db.checkins.push({
      id: Date.now(),
      studentId: id,
      date: today,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    });
    save();
    render();
    toast('Check-in autorizado.');
  }
  if (a === 'export') exportCSV();
}

const modal = document.querySelector('#modal');
document.querySelector('#modal-close').onclick = () => modal.close();
document.querySelector('#modal-cancel').onclick = () => modal.close();

function field(label, name, type = 'text', value = '', extra = '') {
  return `<div class="field"><label>${label}</label><input name="${name}" type="${type}" value="${esc(String(value ?? ''))}" ${extra} required></div>`;
}

function selectField(label, name, opts, selectedVal = '') {
  const htmlOpts = opts.map(o => {
    const val = typeof o === 'object' ? o.value : o;
    const text = typeof o === 'object' ? o.label : o;
    const sel = String(val) === String(selectedVal) ? ' selected' : '';
    return `<option value="${esc(val)}"${sel}>${esc(text)}</option>`;
  }).join('');
  return `<div class="field"><label>${label}</label><select name="${name}" required>${htmlOpts}</select></div>`;
}

function showModal(title, fields, saveFn) {
  document.querySelector('#modal-title').textContent = title;
  document.querySelector('#modal-fields').innerHTML = fields;
  modal.showModal();
  document.querySelector('#modal-form').onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    if (saveFn(data)) {
      modal.close();
      render();
    }
  };
}

function openStudent(id) {
  const s = id ? student(id) : {};
  showModal(
    id ? 'Editar aluno' : 'Cadastrar aluno',
    `<div class="form-grid">${field('Nome completo', 'name', 'text', s.name)}${field('E-mail', 'email', 'email', s.email)}${field('Telefone', 'phone', 'text', s.phone)}${selectField('Plano', 'plan', db.plans.map(p => p.name), s.plan || db.plans[0]?.name || '')}${field('Vencimento', 'due', 'date', s.due || todayISO())}${selectField('Situação', 'status', ['Ativo', 'Inadimplente'], s.status || 'Ativo')}</div>`,
    d => {
      if (id) Object.assign(s, d);
      else db.students.push({ id: Date.now(), ...d });
      save();
      toast('Cadastro salvo.');
      return true;
    }
  );
}

function openPlan() {
  showModal(
    'Novo plano',
    `<div class="form-grid">${field('Nome', 'name')}${field('Duração', 'duration')}${field('Preço (R$)', 'price', 'number', '', 'step="0.01" min="0.01"')}</div>`,
    d => {
      const price = Number(d.price);
      if (price <= 0) {
        toast('O valor do plano deve ser maior que zero (HU03).');
        return false;
      }
      db.plans.push({ id: Date.now(), ...d, price });
      save();
      toast('Plano cadastrado.');
      return true;
    }
  );
}

function openPayment() {
  if (!db.students.length) return toast('Cadastre um aluno antes de lançar cobrança.');
  const studentOpts = db.students.map(s => ({ value: String(s.id), label: s.name }));
  showModal(
    'Lançar cobrança',
    `<div class="form-grid">${selectField('Aluno', 'studentId', studentOpts)}${field('Valor (R$)', 'amount', 'number', '', 'step="0.01" min="0.01"')}${field('Vencimento', 'due', 'date', todayISO())}${selectField('Meio previsto', 'method', ['Pix', 'Cartão', 'Dinheiro', 'Transferência'])}</div>`,
    d => {
      const amount = Number(d.amount);
      if (amount <= 0) {
        toast('O valor da cobrança deve ser maior que zero.');
        return false;
      }
      db.payments.push({ id: Date.now(), ...d, studentId: Number(d.studentId), amount, paid: false });
      // RN03: só marca inadimplente se vencida há mais de 5 dias
      const s = student(d.studentId);
      if (s && daysOverdue(d.due) > TOLERANCE_DAYS) {
        s.status = 'Inadimplente';
      }
      save();
      toast('Cobrança lançada.');
      return true;
    }
  );
}

function openWorkout() {
  if (!db.students.length) return toast('Cadastre um aluno antes de criar uma ficha.');
  const studentOpts = db.students.map(s => ({ value: String(s.id), label: s.name }));
  showModal(
    'Nova ficha de treino',
    `<div class="form-grid">${selectField('Aluno', 'studentId', studentOpts)}${field('Título da ficha', 'title')}<div class="field full"><label>Exercícios e orientações</label><textarea name="details" rows="4" required></textarea></div></div>`,
    d => {
      db.workouts.push({ id: Date.now(), ...d, studentId: Number(d.studentId) });
      save();
      toast('Ficha de treino salva.');
      return true;
    }
  );
}

function fmtDate(s) {
  if (!s) return '—';
  const [y, m, d] = s.split('-');
  return `${d}/${m}/${y}`;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function exportCSV() {
  const rows = [['Aluno', 'Plano', 'Vencimento', 'Status'], ...db.students.map(s => [s.name, s.plan, s.due, s.status])];
  const csv = rows.map(r => r.map(v => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(';')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'fitgestor-relatorio-alunos.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

render();
