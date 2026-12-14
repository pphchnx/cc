(function () {
  var STORE = 'expenses.v1';
  var COLORS = {
    'อาหาร': '#d98c5f',
    'เดินทาง': '#6f9bb5',
    'ที่พัก': '#8f7fb5',
    'ช้อปปิ้ง': '#c97b9a',
    'บิล': '#c9a94f',
    'อื่นๆ': '#8aa596'
  };

  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' });

  var state = load();

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE));
      if (raw && Array.isArray(raw.items)) {
        return { items: raw.items, people: Math.max(1, raw.people | 0 || 1) };
      }
    } catch (e) { /* ใช้ค่าเริ่มต้น */ }
    return { items: [], people: 1 };
  }

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ข้าม */ }
  }

  var toastTimer;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1800);
  }

  function render() {
    var total = state.items.reduce(function (s, i) { return s + i.amount; }, 0);
    $('total').textContent = fmt.format(total);
    $('count').textContent = state.items.length
      ? state.items.length + ' รายการ'
      : 'ยังไม่มีรายการ';
    $('empty').style.display = state.items.length ? 'none' : 'block';
    $('people').textContent = state.people;
    $('each').textContent = fmt.format(total / state.people);

    var list = $('list');
    list.textContent = '';
    state.items.slice().reverse().forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'item';

      var dot = document.createElement('span');
      dot.className = 'dot';
      dot.style.background = COLORS[item.category] || COLORS['อื่นๆ'];

      var info = document.createElement('div');
      info.className = 'info';
      var name = document.createElement('b');
      name.textContent = item.name;
      var cat = document.createElement('small');
      cat.textContent = item.category;
      info.appendChild(name);
      info.appendChild(cat);

      var price = document.createElement('span');
      price.className = 'price';
      price.textContent = fmt.format(item.amount);

      var del = document.createElement('button');
      del.className = 'del';
      del.type = 'button';
      del.textContent = '×';
      del.setAttribute('aria-label', 'ลบรายการ ' + item.name);
      del.addEventListener('click', function () {
        state.items = state.items.filter(function (x) { return x.id !== item.id; });
        save(); render(); toast('ลบรายการแล้ว');
      });

      li.appendChild(dot);
      li.appendChild(info);
      li.appendChild(price);
      li.appendChild(del);
      list.appendChild(li);
    });

    var sums = {};
    state.items.forEach(function (i) { sums[i.category] = (sums[i.category] || 0) + i.amount; });
    var bars = $('bars');
    bars.textContent = '';
    var cats = Object.keys(sums).sort(function (a, b) { return sums[b] - sums[a]; });
    if (!cats.length) {
      var none = document.createElement('li');
      none.className = 'empty';
      none.textContent = 'ยังไม่มีข้อมูล';
      bars.appendChild(none);
    }
    cats.forEach(function (c) {
      var pct = total ? (sums[c] / total) * 100 : 0;
      var li = document.createElement('li');
      var row = document.createElement('div');
      row.className = 'row';
      var l = document.createElement('span');
      l.textContent = c;
      var r = document.createElement('span');
      r.textContent = fmt.format(sums[c]) + ' · ' + Math.round(pct) + '%';
      row.appendChild(l);
      row.appendChild(r);
      var track = document.createElement('div');
      track.className = 'track';
      var fill = document.createElement('div');
      fill.className = 'fill';
      fill.style.width = pct + '%';
      fill.style.background = COLORS[c] || COLORS['อื่นๆ'];
      track.appendChild(fill);
      li.appendChild(row);
      li.appendChild(track);
      bars.appendChild(li);
    });
  }

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('name').value.trim();
    var amount = parseFloat($('amount').value);
    if (!name || !isFinite(amount) || amount <= 0) {
      toast('กรุณากรอกรายการและจำนวนเงินให้ถูกต้อง');
      return;
    }
    state.items.push({
      id: Date.now() + Math.random(),
      name: name,
      amount: Math.round(amount * 100) / 100,
      category: $('category').value
    });
    save(); render();
    $('form').reset();
    $('name').focus();
    toast('เพิ่มรายการแล้ว');
  });

  $('plus').addEventListener('click', function () {
    state.people = Math.min(99, state.people + 1);
    save(); render();
  });
  $('minus').addEventListener('click', function () {
    state.people = Math.max(1, state.people - 1);
    save(); render();
  });

  $('clear').addEventListener('click', function () {
    if (!state.items.length) return;
    if (confirm('ต้องการล้างรายการทั้งหมดใช่หรือไม่?')) {
      state.items = [];
      save(); render(); toast('ล้างรายการทั้งหมดแล้ว');
    }
  });

  render();
})();
