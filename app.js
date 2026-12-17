(function () {
  const cfg = window.QUIZ_CONFIG;
  const logic = window.QuizLogic;
  const screenEl = document.getElementById('screen');

  const state = {
    screen: 'intro',
    serviceId: null,
    quantityId: null,
    priority: null,
    method: null,
    lead: null,
    errors: {},
    sending: false,
    sendError: '',
    sentPayload: null
  };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function service() {
    return logic.findService(cfg, state.serviceId);
  }

  function quantity() {
    return logic.findOption(cfg.quantityOptions, state.quantityId);
  }

  function stepsFor(serviceId) {
    const s = logic.findService(cfg, serviceId);
    const steps = ['service'];
    if (s && s.perUnit) steps.push('quantity');
    steps.push('priority', 'method');
    return steps;
  }

  function go(screen) {
    state.screen = screen;
    if (screen !== 'lead') {
      state.errors = {};
      state.sendError = '';
    }
    render();
  }

  function back() {
    const map = {
      quantity: 'service',
      priority: service() && service().perUnit ? 'quantity' : 'service',
      method: 'priority',
      result: 'method',
      lead: 'result'
    };
    if (map[state.screen]) go(map[state.screen]);
  }

  function progressHtml(screen) {
    const s = service();
    const steps = s ? stepsFor(s.id) : ['service', 'quantity', 'priority', 'method'];
    const index = Math.max(0, steps.indexOf(screen));
    const percent = Math.round(((index + 1) / steps.length) * 100);
    const backButton = screen === 'service'
      ? '<span class="back-spacer" aria-hidden="true"></span>'
      : '<button type="button" class="back-btn" data-action="back" aria-label="Назад">←</button>';
    return `
      <div class="quiz-top">
        ${backButton}
        <div class="quiz-progress-wrap">
          <div class="quiz-progress-label">Шаг ${index + 1} из ${steps.length}</div>
          <div class="quiz-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}">
            <span style="width:${percent}%"></span>
          </div>
        </div>
      </div>`;
  }

  function renderIntro() {
    return `
      <div class="hero">
        <div class="eyebrow">Онлайн-подбор</div>
        <h2 class="hero-title">${esc(cfg.introTitle)}</h2>
        <p class="hero-text">${esc(cfg.introText)}</p>
        <div class="chips">${cfg.introChips.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>
        <button type="button" class="btn btn-primary" data-action="start">Рассчитать стоимость</button>
        <p class="hero-note">Не является медицинской рекомендацией. Точный план лечения определит врач.</p>
      </div>`;
  }

  function renderService() {
    const options = cfg.services.map((item) => `
      <button type="button" class="option-card" data-action="pick-service" data-id="${esc(item.id)}">
        <span class="option-card-title">${esc(item.title)}</span>
        <span class="option-card-hint">${esc(item.hint)}</span>
      </button>`).join('');
    return `
      ${progressHtml('service')}
      <h2 class="question-title">${esc(cfg.servicesQuestion)}</h2>
      <p class="question-sub">Выберите то, что беспокоит сильнее всего. Если не уверены - последний вариант.</p>
      <div class="options options-cards">${options}</div>`;
  }

  function renderQuantity() {
    const s = service();
    const options = cfg.quantityOptions.map((item) => `
      <button type="button" class="pill" data-action="pick-quantity" data-id="${esc(item.id)}">${esc(item.label)}</button>`).join('');
    return `
      ${progressHtml('quantity')}
      <h2 class="question-title">${esc(s.quantityQuestion || cfg.quantityQuestion)}</h2>
      <p class="question-sub">Это нужно, чтобы показать ориентир по количеству.</p>
      <div class="options options-pills">${options}</div>`;
  }

  function renderPriority() {
    const options = cfg.priorityOptions.map((item) => `
      <button type="button" class="option-card option-card-compact" data-action="pick-priority" data-value="${esc(item)}">
        <span class="option-card-title">${esc(item)}</span>
      </button>`).join('');
    return `
      ${progressHtml('priority')}
      <h2 class="question-title">${esc(cfg.priorityQuestion)}</h2>
      <p class="question-sub">Так администратор поймёт, что предложить в первую очередь.</p>
      <div class="options options-cards">${options}</div>`;
  }

  function renderMethod() {
    const options = cfg.methodOptions.map((item) => `
      <button type="button" class="pill" data-action="pick-method" data-value="${esc(item)}">${esc(item)}</button>`).join('');
    return `
      ${progressHtml('method')}
      <h2 class="question-title">${esc(cfg.methodQuestion)}</h2>
      <p class="question-sub">Администратор свяжется выбранным способом.</p>
      <div class="options options-pills">${options}</div>`;
  }

  function renderResult() {
    const s = service();
    const q = quantity();
    const calc = logic.calculate(s, q);
    const price = calc.consult
      ? '<div class="result-price result-price-consult">Стоимость определим на консультации</div>'
      : `<div class="result-price">от ${esc(logic.formatMoney(calc.min))} до ${esc(logic.formatMoney(calc.max))}</div>`;
    const rows = [
      ['Услуга', s.title],
      ...(s.perUnit && q ? [['Количество', q.label]] : []),
      ['Приоритет', state.priority],
      ['Связь', state.method]
    ].map(([label, value]) => `<div class="result-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('');
    return `
      <div class="result-head">
        <div class="result-badge">${s.title}</div>
        <h2 class="question-title">${esc(cfg.resultTitle)}</h2>
        ${price}
        <p class="question-sub">${esc(cfg.resultNote)}</p>
      </div>
      <div class="result-rows">${rows}</div>
      <button type="button" class="btn btn-primary" data-action="to-lead">Записаться на консультацию</button>
      <button type="button" class="btn btn-link" data-action="back">Изменить ответы</button>`;
  }

  function renderLead() {
    const lead = state.lead || { name: '', phone: '', consent: false };
    const errors = state.errors || {};
    return `
      <div class="quiz-top">
        <button type="button" class="back-btn" data-action="back" aria-label="Назад">←</button>
        <div class="quiz-progress-wrap">
          <div class="quiz-progress-label">Последний шаг</div>
          <div class="quiz-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">
            <span style="width:100%"></span>
          </div>
        </div>
      </div>
      <h2 class="question-title">${esc(cfg.leadTitle)}</h2>
      <p class="question-sub">${esc(cfg.leadText)}</p>
      <form id="lead-form" class="lead-form" novalidate>
        <label class="field">
          <span class="field-label">Имя</span>
          <input class="input" name="name" autocomplete="name" value="${esc(lead.name)}" aria-invalid="${errors.name ? 'true' : 'false'}" placeholder="Как к вам обращаться">
          ${errors.name ? `<span class="field-error" role="alert">${esc(errors.name)}</span>` : ''}
        </label>
        <label class="field">
          <span class="field-label">Телефон</span>
          <input class="input" name="phone" type="tel" autocomplete="tel" inputmode="tel" value="${esc(lead.phone)}" aria-invalid="${errors.phone ? 'true' : 'false'}" placeholder="+7 900 123-45-67">
          ${errors.phone ? `<span class="field-error" role="alert">${esc(errors.phone)}</span>` : ''}
        </label>
        <label class="checkbox">
          <input type="checkbox" name="consent" ${lead.consent ? 'checked' : ''} aria-invalid="${errors.consent ? 'true' : 'false'}">
          <span>${esc(cfg.consentText)} и <a href="${esc(cfg.privacyUrl)}" target="_blank" rel="noopener">политикой конфиденциальности</a></span>
        </label>
        ${errors.consent ? `<span class="field-error" role="alert">${esc(errors.consent)}</span>` : ''}
        ${state.sendError ? `<p class="form-error" role="alert">${esc(state.sendError)}</p>` : ''}
        <button type="submit" class="btn btn-primary" ${state.sending ? 'disabled' : ''}>${state.sending ? 'Отправляем…' : 'Отправить заявку'}</button>
        <p class="form-note">В демо-режиме данные никуда не отправляются. В боевой версии заявка уходит в CRM или Telegram.</p>
      </form>`;
  }

  function renderSuccess() {
    const payload = state.sentPayload || {};
    const preview = cfg.demo
      ? `<details class="admin-preview">
           <summary>Что получит администратор</summary>
           <pre>${esc(JSON.stringify(payload, null, 2))}</pre>
         </details>`
      : '';
    return `
      <div class="success">
        <div class="success-icon" aria-hidden="true">✓</div>
        <h2 class="question-title">${esc(cfg.successTitle)}</h2>
        <p class="question-sub">${esc(cfg.successText)}</p>
        <div class="result-rows">
          <div class="result-row"><span>Имя</span><strong>${esc(payload.name)}</strong></div>
          <div class="result-row"><span>Телефон</span><strong>${esc(payload.phone)}</strong></div>
          <div class="result-row"><span>Услуга</span><strong>${esc(payload.service)}</strong></div>
        </div>
        ${preview}
        <button type="button" class="btn btn-primary" data-action="restart">Пройти ещё раз</button>
        <a class="btn btn-link" href="tel:${esc(cfg.phone)}">Позвонить в клинику</a>
      </div>`;
  }

  function render() {
    const renderers = {
      intro: renderIntro,
      service: renderService,
      quantity: renderQuantity,
      priority: renderPriority,
      method: renderMethod,
      result: renderResult,
      lead: renderLead,
      success: renderSuccess
    };
    const renderFn = renderers[state.screen] || renderIntro;
    screenEl.innerHTML = renderFn();
  }

  function buildPayload(lead) {
    const s = service();
    const q = quantity();
    const calc = logic.calculate(s, q);
    return {
      clinic: cfg.clinicName,
      name: lead.name,
      phone: lead.phone,
      method: state.method,
      service: s.title,
      quantity: s.perUnit && q ? q.label : null,
      priority: state.priority,
      estimate: calc.consult ? null : { min: calc.min, max: calc.max },
      createdAt: new Date().toISOString()
    };
  }

  async function submitLead(lead) {
    const payload = buildPayload(lead);
    state.lead = lead;
    state.errors = {};
    state.sendError = '';

    if (cfg.webhookUrl) {
      state.sending = true;
      render();
      try {
        const response = await fetch(cfg.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('HTTP ' + response.status);
      } catch (error) {
        state.sending = false;
        state.sendError = 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните в клинику.';
        render();
        return;
      }
      state.sending = false;
    }

    state.sentPayload = payload;
    state.screen = 'success';
    render();
  }

  screenEl.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;

    if (action === 'start') {
      go('service');
    } else if (action === 'back') {
      back();
    } else if (action === 'pick-service') {
      state.serviceId = target.dataset.id;
      state.quantityId = null;
      const s = service();
      go(s.perUnit ? 'quantity' : 'priority');
    } else if (action === 'pick-quantity') {
      state.quantityId = target.dataset.id;
      go('priority');
    } else if (action === 'pick-priority') {
      state.priority = target.dataset.value;
      go('method');
    } else if (action === 'pick-method') {
      state.method = target.dataset.value;
      go('result');
    } else if (action === 'to-lead') {
      go('lead');
    } else if (action === 'restart') {
      state.serviceId = null;
      state.quantityId = null;
      state.priority = null;
      state.method = null;
      state.lead = null;
      state.sentPayload = null;
      state.errors = {};
      state.sendError = '';
      go('intro');
    }
  });

  screenEl.addEventListener('submit', (event) => {
    if (!event.target.matches('#lead-form')) return;
    event.preventDefault();
    const formData = new FormData(event.target);
    const lead = {
      name: String(formData.get('name') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      consent: formData.get('consent') === 'on'
    };
    const errors = logic.validateLead(lead);
    if (Object.keys(errors).length) {
      state.lead = lead;
      state.errors = errors;
      render();
      return;
    }
    submitLead(lead);
  });

  document.getElementById('clinicName').textContent = cfg.clinicName;
  document.getElementById('clinicTagline').textContent = cfg.tagline;
  document.getElementById('footerDisclaimer').textContent = `${cfg.disclaimer} ${cfg.medicalDisclaimer}`;
  document.getElementById('demoBadge').hidden = !cfg.demo;
  document.documentElement.style.setProperty('--accent', cfg.accent);
  document.documentElement.style.setProperty('--accent-soft', cfg.accentSoft);

  render();
})();
