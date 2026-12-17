/* TaskTracker. ЛР №6 (делегування подій, модальне вікно) і ЛР №7 (кошик, пагінація) */
(function () {
  var PER_PAGE = 3;               // елементів кошика на одній сторінці
  var KEY = 'tt-cart';

  var products = [
    { id: 1, emoji: '📅', name: 'Планувальник Pro', price: 199, text: 'Календарний режим, нагадування та повторювані завдання. Підходить для планування семестру.' },
    { id: 2, emoji: '👥', name: 'Командні дошки', price: 349, text: 'Спільні дошки для групових проєктів: призначення виконавців і коментарі до завдань.' },
    { id: 3, emoji: '📊', name: 'Звіти й статистика', price: 249, text: 'Графіки виконання завдань за тиждень і місяць, експорт звіту у PDF.' },
    { id: 4, emoji: '🎨', name: 'Набір тем оформлення', price: 99, text: 'П’ять додаткових кольорових тем і темний режим для комфортної роботи ввечері.' },
    { id: 5, emoji: '⏱️', name: 'Таймер Pomodoro', price: 79, text: 'Вбудований таймер для робочих інтервалів із короткими перервами та підрахунком циклів.' },
    { id: 6, emoji: '☁️', name: 'Хмарна синхронізація', price: 149, text: 'Синхронізація завдань між пристроями та резервні копії за останні 30 днів.' },
    { id: 7, emoji: '🏷️', name: 'Теги й фільтри', price: 59, text: 'Власні теги, збережені фільтри та швидкий пошук за назвою або терміном.' },
    { id: 8, emoji: '📎', name: 'Вкладення до завдань', price: 119, text: 'Додавайте файли й посилання до завдань, до 500 МБ на обліковий запис.' }
  ];

  var list = document.getElementById('products');
  var modal = document.getElementById('modal');
  var modalTitle = document.getElementById('modal-title');
  var modalPrice = document.getElementById('modal-price');
  var modalText = document.getElementById('modal-text');
  var modalAdd = document.getElementById('modal-add');
  var cartList = document.getElementById('cart-list');
  var cartEmpty = document.getElementById('cart-empty');
  var cartCount = document.getElementById('cart-count');
  var cartTotal = document.getElementById('cart-total');
  var pager = document.getElementById('pager');
  var currentId = null;
  var page = 1;
  var cart = load();

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function find(id) {
    return products.filter(function (p) { return p.id === id; })[0];
  }

  /* ---- Каталог ---- */
  list.innerHTML = products.map(function (p) {
    return '<li class="product" data-id="' + p.id + '" tabindex="0">' +
      '<div class="emoji">' + p.emoji + '</div><h3>' + p.name + '</h3>' +
      '<div class="price">' + p.price + ' грн</div></li>';
  }).join('');

  /* ---- ЛР №6: делегування подій. Один слухач на ul.products ---- */
  function openFromEvent(event) {
    var card = event.target.closest('.product');
    if (!card || !list.contains(card)) return;      // клік між картками — нічого
    var p = find(Number(card.dataset.id));
    currentId = p.id;
    modalTitle.textContent = p.emoji + ' ' + p.name;
    modalPrice.textContent = p.price + ' грн';
    modalText.textContent = p.text;
    modal.hidden = false;
    modalAdd.focus();
  }
  list.addEventListener('click', openFromEvent);
  list.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') openFromEvent(e);
  });

  function closeModal() { modal.hidden = true; }
  document.getElementById('modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* ---- ЛР №7: кошик з пагінацією ---- */
  function addToCart(id) {
    var row = cart.filter(function (r) { return r.id === id; })[0];
    if (row) row.qty += 1; else cart.push({ id: id, qty: 1 });
    save();
    render();
  }
  modalAdd.addEventListener('click', function () {
    addToCart(currentId);
    page = Math.ceil(cart.length / PER_PAGE);       // перейти на сторінку з новим товаром
    render();
    closeModal();
  });

  function render() {
    var pages = Math.max(1, Math.ceil(cart.length / PER_PAGE));
    if (page > pages) page = pages;
    var start = (page - 1) * PER_PAGE;
    var slice = cart.slice(start, start + PER_PAGE);

    cartList.innerHTML = slice.map(function (r) {
      var p = find(r.id);
      return '<li data-id="' + r.id + '"><span class="name">' + p.emoji + ' ' + p.name +
        '<br><small>' + p.price + ' грн</small></span>' +
        '<span class="qty"><button type="button" data-act="minus" aria-label="Менше">−</button>' + r.qty +
        '<button type="button" data-act="plus" aria-label="Більше">+</button></span>' +
        '<button type="button" class="remove" data-act="remove" aria-label="Видалити">×</button></li>';
    }).join('');

    var total = 0, count = 0;
    cart.forEach(function (r) { total += find(r.id).price * r.qty; count += r.qty; });
    cartTotal.textContent = total;
    cartCount.textContent = count;
    cartEmpty.hidden = cart.length > 0;

    var html = '';
    if (pages > 1) {
      html += '<button type="button" data-page="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + '>‹</button>';
      for (var i = 1; i <= pages; i++) {
        html += '<button type="button" data-page="' + i + '"' + (i === page ? ' class="active"' : '') + '>' + i + '</button>';
      }
      html += '<button type="button" data-page="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + '>›</button>';
    }
    pager.innerHTML = html;
  }

  // делегування в кошику: плюс, мінус, видалення
  cartList.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var id = Number(btn.closest('li').dataset.id);
    var row = cart.filter(function (r) { return r.id === id; })[0];
    if (btn.dataset.act === 'plus') row.qty += 1;
    if (btn.dataset.act === 'minus') row.qty -= 1;
    if (btn.dataset.act === 'remove' || row.qty <= 0) cart = cart.filter(function (r) { return r.id !== id; });
    save();
    render();
  });
  pager.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-page]');
    if (!btn || btn.disabled) return;
    page = Number(btn.dataset.page);
    render();
  });
  document.getElementById('cart-clear').addEventListener('click', function () {
    cart = []; page = 1; save(); render();
  });

  render();
})();
