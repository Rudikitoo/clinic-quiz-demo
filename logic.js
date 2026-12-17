// Чистая логика квиза: без DOM, чтобы её можно было проверить в Node.
(function (root) {
  function findService(config, id) {
    return config.services.find((s) => s.id === id) || null;
  }

  function findOption(options, id) {
    return options.find((o) => o.id === id) || null;
  }

  function calculate(service, quantity) {
    if (!service || service.price[0] === 0) {
      return { consult: true, min: 0, max: 0 };
    }
    const q = service.perUnit && quantity ? quantity : { min: 1, max: 1 };
    return {
      consult: false,
      min: service.price[0] * q.min,
      max: service.price[1] * q.max
    };
  }

  function normalizePhone(value) {
    const digits = String(value || '').replace(/\D/g, '');
    if (digits.length === 10 && digits[0] === '9') return '7' + digits;
    if (digits.length === 11 && digits[0] === '8') return '7' + digits.slice(1);
    return digits;
  }

  function validatePhone(value) {
    const digits = normalizePhone(value);
    return digits.length === 11 && digits[0] === '7';
  }

  function validateLead(lead) {
    const errors = {};
    if (!lead || String(lead.name || '').trim().length < 2) {
      errors.name = 'Укажите имя';
    }
    if (!validatePhone(lead && lead.phone)) {
      errors.phone = 'Укажите телефон в формате +7 900 123-45-67';
    }
    if (!lead || !lead.consent) {
      errors.consent = 'Нужно согласие на обработку данных';
    }
    return errors;
  }

  function formatMoney(value) {
    return new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
  }

  const QuizLogic = {
    findService,
    findOption,
    calculate,
    normalizePhone,
    validatePhone,
    validateLead,
    formatMoney
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = QuizLogic;
  root.QuizLogic = QuizLogic;
})(typeof window !== 'undefined' ? window : globalThis);
