let mode = 'individual';
let nextPersonId = 3;
let nextItemId = 100;

let people = [
  { id: 1, name: 'Pessoa 1', cover: true, items: [{ id: 1, name: '', price: '' }] },
  { id: 2, name: 'Pessoa 2', cover: true, items: [{ id: 2, name: '', price: '' }] },
];

const peopleListEl   = document.getElementById('peopleList');
const resultsEl      = document.getElementById('results');
const settingsEl     = document.getElementById('settingsSection');
const billSectionEl  = document.getElementById('billSection');
const billDividerEl  = document.getElementById('billDivider');
const coverEnabledEl = document.getElementById('coverEnabled');
const coverValueEl   = document.getElementById('coverValue');
const serviceEnabledEl = document.getElementById('serviceEnabled');
const billTotalEl    = document.getElementById('billTotal');

const fmt = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = el => { const v = parseFloat(el.value); return isNaN(v) ? 0 : v; };
const esc = str => { const d = document.createElement('div'); d.textContent = str; return d.innerHTML; };

function personTotal(p) {
  const itemSum = p.items.reduce((s, it) => s + (parseFloat(it.price) || 0), 0);
  const cover = coverEnabledEl.checked && p.cover ? (parseFloat(coverValueEl.value) || 0) : 0;
  const sub = itemSum + cover;
  return serviceEnabledEl.checked ? sub * 1.1 : sub;
}

function renderPeople() {
  const coverEnabled = coverEnabledEl.checked;

  peopleListEl.innerHTML = '';

  people.forEach(p => {
    const card = document.createElement('div');
    card.className = 'person-card';

    const header = document.createElement('div');
    header.className = 'person-header';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'person-name';
    nameInput.placeholder = 'Nome';
    nameInput.value = p.name;
    nameInput.addEventListener('input', e => { p.name = e.target.value; compute(); });

    const coverLabel = document.createElement('label');
    coverLabel.className = 'cover-check' + (coverEnabled ? '' : ' hidden');
    coverLabel.innerHTML = `<input type="checkbox" ${p.cover ? 'checked' : ''}><span>cover</span>`;
    coverLabel.querySelector('input').addEventListener('change', e => { p.cover = e.target.checked; compute(); });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-person';
    removeBtn.title = 'remover pessoa';
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => {
      if (people.length <= 1) return;
      people = people.filter(x => x.id !== p.id);
      renderPeople();
      compute();
    });

    header.appendChild(nameInput);
    header.appendChild(coverLabel);
    header.appendChild(removeBtn);
    card.appendChild(header);

    if (mode === 'individual') {
      const itemsList = document.createElement('div');
      itemsList.className = 'items-list';

      p.items.forEach(it => {
        const row = document.createElement('div');
        row.className = 'item-row';

        const nameIn = document.createElement('input');
        nameIn.type = 'text';
        nameIn.className = 'item-name';
        nameIn.placeholder = 'Item (ex: cerveja)';
        nameIn.value = it.name;
        nameIn.addEventListener('input', e => { it.name = e.target.value; });

        const priceWrap = document.createElement('div');
        priceWrap.className = 'item-price-wrap';
        priceWrap.innerHTML = '<span>R$</span>';

        const priceIn = document.createElement('input');
        priceIn.type = 'number';
        priceIn.className = 'item-price';
        priceIn.placeholder = '0,00';
        priceIn.step = '0.01';
        priceIn.min = '0';
        priceIn.inputMode = 'decimal';
        priceIn.value = it.price;
        priceIn.addEventListener('input', e => { it.price = e.target.value; compute(); });
        priceWrap.appendChild(priceIn);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'remove-item';
        delBtn.title = 'remover item';
        delBtn.textContent = '×';
        delBtn.addEventListener('click', () => {
          if (p.items.length <= 1) { it.name = ''; it.price = ''; nameIn.value = ''; priceIn.value = ''; compute(); return; }
          p.items = p.items.filter(x => x.id !== it.id);
          renderPeople();
          compute();
        });

        row.appendChild(nameIn);
        row.appendChild(priceWrap);
        row.appendChild(delBtn);
        itemsList.appendChild(row);
      });

      card.appendChild(itemsList);

      const itemSum = p.items.reduce((s, it) => s + (parseFloat(it.price) || 0), 0);
      const sub = document.createElement('div');
      sub.className = 'person-subtotal';
      sub.innerHTML = `<span>consumo</span><strong>R$ ${fmt(itemSum)}</strong>`;
      card.appendChild(sub);

      const addItemBtn = document.createElement('button');
      addItemBtn.type = 'button';
      addItemBtn.className = 'add-item-btn';
      addItemBtn.textContent = '+ adicionar item';
      addItemBtn.addEventListener('click', () => {
        p.items.push({ id: nextItemId++, name: '', price: '' });
        renderPeople();
        // foca no novo campo de nome
        const rows = card.querySelectorAll('.item-row');
        const last = rows[rows.length - 1];
        if (last) last.querySelector('.item-name').focus();
      });
      card.appendChild(addItemBtn);
    }

    peopleListEl.appendChild(card);
  });
}

function compute() {
  const serviceEnabled = serviceEnabledEl.checked;
  const billTotal = num(billTotalEl);
  let html = '';

  if (mode === 'individual') {
    let calculatedTotal = 0;

    people.forEach(p => {
      const total = personTotal(p);
      calculatedTotal += total;
      const name = p.name.trim() || 'Sem nome';
      html += `<div class="result-row"><span>${esc(name)}</span><span class="amount">R$ ${fmt(total)}</span></div>`;
    });

    if (serviceEnabled) {
      html += `<div class="result-row muted"><span>Inclui 10% de serviço</span></div>`;
    }

    html += `<div class="result-row grand-total"><span>Total calculado</span><span class="amount">R$ ${fmt(calculatedTotal)}</span></div>`;

    if (billTotal > 0) {
      html += `<div class="result-row muted"><span>Valor da conta</span><span class="amount">R$ ${fmt(billTotal)}</span></div>`;
      const diff = billTotal - calculatedTotal;
      html += '<div class="stamp-area">';
      if (Math.abs(diff) < 0.02) {
        html += `<div class="stamp ok">Bateu certinho ✓</div>`;
      } else if (diff > 0) {
        html += `<div class="stamp bad">Falta cobrir<small>R$ ${fmt(diff)}</small></div>`;
      } else {
        html += `<div class="stamp bad">Sobrou<small>R$ ${fmt(Math.abs(diff))}</small></div>`;
      }
      html += '</div>';
    } else {
      html += `<div class="results-hint">informe o valor total da conta para confirmar</div>`;
    }

  } else {
    // dividir igual
    const n = people.length || 1;
    const perPerson = billTotal / n;

    if (billTotal > 0) {
      people.forEach(p => {
        const name = p.name.trim() || 'Sem nome';
        html += `<div class="result-row"><span>${esc(name)}</span><span class="amount">R$ ${fmt(perPerson)}</span></div>`;
      });
      html += `<div class="result-row grand-total"><span>Total da conta</span><span class="amount">R$ ${fmt(billTotal)}</span></div>`;
      html += `<div class="result-row muted"><span>Dividido entre ${n} ${n === 1 ? 'pessoa' : 'pessoas'}</span></div>`;
    } else {
      html += `<div class="results-hint">informe o valor total da conta para dividir</div>`;
    }
  }

  resultsEl.innerHTML = html;

  if (mode === 'individual') {
    const cards = peopleListEl.querySelectorAll('.person-card');
    cards.forEach((card, i) => {
      const p = people[i];
      if (!p) return;
      const sub = card.querySelector('.person-subtotal strong');
      if (sub) {
        const itemSum = p.items.reduce((s, it) => s + (parseFloat(it.price) || 0), 0);
        sub.textContent = `R$ ${fmt(itemSum)}`;
      }
    });
  }
}

document.querySelectorAll('.mode-switch button').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.classList.contains('active')) return;
    mode = btn.dataset.mode;
    document.querySelectorAll('.mode-switch button').forEach(b => b.classList.toggle('active', b === btn));
    const isIgual = mode === 'igual';
    settingsEl.classList.toggle('hidden', isIgual);
    renderPeople();
    compute();
  });
});

coverEnabledEl.addEventListener('change', e => {
  coverValueEl.disabled = !e.target.checked;
  renderPeople();
  compute();
});
coverValueEl.addEventListener('input', compute);
serviceEnabledEl.addEventListener('change', () => { compute(); });
billTotalEl.addEventListener('input', compute);

document.getElementById('addPerson').addEventListener('click', () => {
  people.push({ id: nextPersonId++, name: `Pessoa ${people.length + 1}`, cover: true, items: [{ id: nextItemId++, name: '', price: '' }] });
  renderPeople();
  compute();
  const cards = peopleListEl.querySelectorAll('.person-card');
  const last = cards[cards.length - 1];
  if (last) last.querySelector('.person-name').focus();
});

renderPeople();
compute();
