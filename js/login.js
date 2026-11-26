/* TaskTracker. ЛР №4, завдання 10 — вікно авторизації з перевіркою введених даних */
(function () {
  var form = document.getElementById('login-form');
  var email = document.getElementById('email');
  var password = document.getElementById('password');
  var toggle = document.getElementById('toggle');
  var remember = document.getElementById('remember');
  var result = document.getElementById('result');

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Повертає текст помилки або порожній рядок, якщо значення коректне
  function checkEmail(value) {
    if (value.trim() === '') return 'Введіть електронну пошту';
    if (!EMAIL_RE.test(value.trim())) return 'Невірний формат пошти (приклад: name@example.com)';
    return '';
  }

  function checkPassword(value) {
    if (value === '') return 'Введіть пароль';
    if (value.length < 8) return 'Пароль має містити щонайменше 8 символів';
    if (/\s/.test(value)) return 'Пароль не повинен містити пробілів';
    if (!/[A-Za-zА-Яа-яІіЇїЄєҐґ]/.test(value)) return 'Пароль має містити хоча б одну літеру';
    if (!/\d/.test(value)) return 'Пароль має містити хоча б одну цифру';
    return '';
  }

  function show(input, message) {
    document.getElementById(input.id + '-error').textContent = message;
    input.classList.toggle('invalid', message !== '');
    input.classList.toggle('valid', message === '' && input.value !== '');
    input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
    return message === '';
  }

  function validateEmail() { return show(email, checkEmail(email.value)); }
  function validatePassword() { return show(password, checkPassword(password.value)); }

  email.addEventListener('blur', validateEmail);
  password.addEventListener('blur', validatePassword);
  email.addEventListener('input', function () { if (email.classList.contains('invalid')) validateEmail(); });
  password.addEventListener('input', function () { if (password.classList.contains('invalid')) validatePassword(); });

  toggle.addEventListener('click', function () {
    var hidden = password.type === 'password';
    password.type = hidden ? 'text' : 'password';
    toggle.textContent = hidden ? 'Сховати' : 'Показати';
    toggle.setAttribute('aria-label', hidden ? 'Сховати пароль' : 'Показати пароль');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var okEmail = validateEmail();
    var okPass = validatePassword();
    result.className = 'result';

    if (!okEmail || !okPass) {
      result.textContent = 'Виправте помилки у формі';
      result.classList.add('fail');
      (okEmail ? password : email).focus();
      return;
    }

    // Дані коректні. Сервера в застосунку немає, тому лише повідомляємо про успіх.
    try {
      if (remember.checked) localStorage.setItem('tt-email', email.value.trim());
      else localStorage.removeItem('tt-email');
    } catch (err) {}
    result.textContent = 'Дані коректні. Вхід виконано: ' + email.value.trim();
    result.classList.add('ok');
  });

  // Підставити збережену пошту
  try {
    var saved = localStorage.getItem('tt-email');
    if (saved) { email.value = saved; remember.checked = true; }
  } catch (err) {}
})();
