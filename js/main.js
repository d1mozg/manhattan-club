'use strict';

/* 5. LocalStorage: безпечні обгортки */
const storage = {
    get(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* сховище недоступне */ }
    }
};

const STORAGE_KEYS = {
    theme: 'manhattan-theme',
    fontSize: 'manhattan-font-size',
    userName: 'manhattan-user-name'
};

/* 3.1. Перемикання теми (dark / light) */
function applyTheme(theme) {
    const root = document.documentElement;
    const btn = document.getElementById('theme-toggle');
    const isLight = theme === 'light';

    root.classList.toggle('light-theme', isLight);
    root.classList.toggle('dark-theme', !isLight);

    if (btn) {
        btn.textContent = isLight ? '☾' : '☀';
        btn.title = isLight ? 'Увімкнути темну тему' : 'Увімкнути світлу тему';
    }
}

function initThemeToggle() {
    applyTheme(storage.get(STORAGE_KEYS.theme) || 'dark');

    const btn = document.getElementById('theme-toggle');
    if (!btn) return;

    btn.addEventListener('click', () => {
        const next = document.documentElement.classList.contains('light-theme') ? 'dark' : 'light';
        applyTheme(next);
        storage.set(STORAGE_KEYS.theme, next);
    });
}

/* 2.1. Маніпуляція елементами */
function highlightCards() {
    // Знаходимо всі картки (страви, події, корпоративні опції) і змінюємо їм стиль
    const cards = document.querySelectorAll('.dish-card, .event-card, .corporate-card');

    cards.forEach((card) => {
        card.style.borderLeft = '4px solid var(--c-accent)';
        card.style.boxShadow = '0 6px 18px rgb(0 0 0 / 0.25)';
    });
}

function appendMainNote() {
    const main = document.querySelector('main');
    if (!main) return;

    const note = document.createElement('p');
    note.className = 'js-note';
    note.textContent = 'Порада: натисніть ↑ або ↓ на клавіатурі, щоб збільшити чи зменшити розмір шрифту.';
    main.append(note);
}

/* 2.2. Поточна дата у футері */
function showFooterDate() {
    const footer = document.querySelector('body > footer');
    if (!footer) return;

    const today = new Date().toLocaleDateString('uk-UA', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    const dateEl = document.createElement('p');
    dateEl.className = 'footer-date';
    dateEl.textContent = `Сьогодні: ${today}`;
    footer.append(dateEl);
}

/* 2.2. Акордеон «Показати більше»  */
function initShowMore() {
    const btn = document.getElementById('more-btn');
    const text = document.getElementById('more-text');
    if (!btn || !text) return;

    btn.addEventListener('click', () => {
        const isHidden = text.hidden;
        text.hidden = !isHidden;
        btn.textContent = isHidden ? 'ПРИХОВАТИ' : 'ПОКАЗАТИ БІЛЬШЕ';
        btn.setAttribute('aria-expanded', String(isHidden));
    });
}

/* 3.2. Підсвітка меню навігації (JS-класами) */
function initNavHover() {
    const links = document.querySelectorAll('body > header nav a');

    links.forEach((link) => {
        link.addEventListener('mouseenter', () => link.classList.add('nav-hover'));
        link.addEventListener('mouseleave', () => link.classList.remove('nav-hover'));
    });
}

/* 3.2. Розмір шрифту стрілками ArrowUp / ArrowDown */
const FONT = { min: 80, max: 140, step: 10, base: 100 };

function setFontSize(percent) {
    const size = Math.min(FONT.max, Math.max(FONT.min, percent));
    document.documentElement.style.fontSize = `${size}%`;
    storage.set(STORAGE_KEYS.fontSize, String(size));
    return size;
}

function initFontKeys() {
    let current = Number(storage.get(STORAGE_KEYS.fontSize)) || FONT.base;
    current = setFontSize(current);

    document.addEventListener('keydown', (event) => {
        // Не заважаємо введенню тексту та вибору у формах
        const tag = event.target.tagName;
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || event.target.isContentEditable) return;

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            current = setFontSize(current + FONT.step);
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            current = setFontSize(current - FONT.step);
        }
    });
}

/* 4. Форма зворотного зв'язку: submit + валідація */
const validators = {
    name(value) {
        if (value.length === 0) return 'Введіть ваше ім\'я.';
        if (value.length < 3) return 'Ім\'я має містити мінімум 3 символи.';
        return '';
    },
    email(value) {
        if (value.length === 0) return 'Введіть email.';
        if (!value.includes('@')) return 'Email має містити символ @.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Вкажіть коректний домен, наприклад: name@mail.com.';
        return '';
    },
    message(value) {
        if (value.length === 0) return 'Введіть повідомлення.';
        if (value.length < 10) return `Повідомлення має містити мінімум 10 символів (зараз ${value.length}).`;
        return '';
    }
};

function setFieldError(field, message) {
    const errorEl = document.getElementById(`${field.id}-error`);

    field.classList.toggle('input-error', Boolean(message));
    field.classList.toggle('input-ok', !message);
    field.setAttribute('aria-invalid', String(Boolean(message)));
    if (errorEl) errorEl.textContent = message;
}

function clearFieldState(field) {
    field.classList.remove('input-error', 'input-ok');
    field.removeAttribute('aria-invalid');
    const errorEl = document.getElementById(`${field.id}-error`);
    if (errorEl) errorEl.textContent = '';
}

function showGreeting(name) {
    const greeting = document.getElementById('feedback-greeting');
    if (!greeting || !name) return;
    greeting.textContent = `Раді бачити вас знову, ${name}!`;
    greeting.hidden = false;
}

function initFeedbackForm() {
    const form = document.getElementById('feedback-form');
    const output = document.getElementById('form-output');
    if (!form || !output) return;

    const fields = {
        name: form.elements.name,
        email: form.elements.email,
        message: form.elements.message
    };

    // LocalStorage: підставляємо збережене ім'я
    const savedName = storage.get(STORAGE_KEYS.userName);
    if (savedName) {
        fields.name.value = savedName;
        showGreeting(savedName);
    }

    // Повторна перевірка поля під час введення, якщо воно вже з помилкою
    Object.entries(fields).forEach(([key, field]) => {
        field.addEventListener('input', () => {
            if (field.classList.contains('input-error') || field.classList.contains('input-ok')) {
                setFieldError(field, validators[key](field.value.trim()));
            }
            output.hidden = true;
        });
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        // Зчитуємо дані з усіх полів форми
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => { data[key] = String(value).trim(); });

        // Валідація
        let firstInvalid = null;
        Object.entries(fields).forEach(([key, field]) => {
            const error = validators[key](data[key]);
            setFieldError(field, error);
            if (error && !firstInvalid) firstInvalid = field;
        });

        if (firstInvalid) {
            output.hidden = true;
            firstInvalid.focus();
            console.warn('Форма містить помилки:', data);
            return;
        }

        // Успішна валідація
        console.log('Дані форми зворотного зв\'язку:');
        console.table(data);

        storage.set(STORAGE_KEYS.userName, data.name);
        showGreeting(data.name);

        output.replaceChildren();
        const title = document.createElement('p');
        title.className = 'form-output-title';
        title.textContent = 'Форма успішно надіслана!';

        const list = document.createElement('ul');
        [['Ім\'я', data.name], ['Email', data.email], ['Повідомлення', data.message]].forEach(([label, value]) => {
            const li = document.createElement('li');
            const strong = document.createElement('strong');
            strong.textContent = `${label}: `;
            li.append(strong, value);
            list.append(li);
        });

        output.append(title, list);
        output.hidden = false;

        form.reset();
        Object.values(fields).forEach(clearFieldState);
    });
}

/* Запуск */
document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    highlightCards();
    appendMainNote();
    showFooterDate();
    initShowMore();
    initNavHover();
    initFontKeys();
    initFeedbackForm();
});
