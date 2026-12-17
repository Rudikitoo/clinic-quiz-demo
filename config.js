// Конфиг демо. Всё, что меняется под клиента, должно быть здесь.
window.QUIZ_CONFIG = {
  demo: true,
  clinicName: 'Стоматология "Демо"',
  tagline: 'Подбор лечения и расчёт стоимости',
  phone: '+7 (900) 000-00-00',
  whatsapp: '',
  telegram: '',
  accent: '#0f766e',
  accentSoft: '#e6f4f1',
  privacyUrl: 'privacy.html',

  introTitle: 'Подберём лечение и рассчитаем стоимость',
  introText: 'Ответьте на 4 вопроса. Покажем ориентировочный диапазон цен и запишем на консультацию.',
  introChips: ['2 минуты', 'Без звонков', 'Ориентировочно'],

  servicesQuestion: 'Что вас беспокоит?',
  quantityQuestion: 'Сколько нужно восстановить?',
  priorityQuestion: 'Что для вас важнее?',
  methodQuestion: 'Как удобнее связаться?',

  services: [
    {
      id: 'implant',
      title: 'Имплантация',
      hint: 'Восстановление отсутствующего зуба',
      price: [45000, 90000],
      perUnit: true,
      unitLabel: 'имплантов',
      quantityQuestion: 'Сколько имплантов планируете?'
    },
    {
      id: 'crown',
      title: 'Коронка',
      hint: 'Защита зуба после лечения',
      price: [15000, 40000],
      perUnit: true,
      unitLabel: 'коронок',
      quantityQuestion: 'Сколько коронок нужно?'
    },
    {
      id: 'veneer',
      title: 'Виниры',
      hint: 'Эстетическая реставрация',
      price: [25000, 70000],
      perUnit: true,
      unitLabel: 'зубов',
      quantityQuestion: 'Сколько зубов планируете?'
    },
    {
      id: 'caries',
      title: 'Лечение кариеса',
      hint: 'Пломба и обработка зуба',
      price: [5000, 15000],
      perUnit: true,
      unitLabel: 'зубов',
      quantityQuestion: 'Сколько зубов нужно пролечить?'
    },
    {
      id: 'hygiene',
      title: 'Профгигиена',
      hint: 'Ультразвук и полировка',
      price: [4000, 9000],
      perUnit: false
    },
    {
      id: 'braces',
      title: 'Брекеты или элайнеры',
      hint: 'Исправление прикуса',
      price: [120000, 350000],
      perUnit: false
    },
    {
      id: 'whitening',
      title: 'Отбеливание',
      hint: 'Эстетика улыбки',
      price: [15000, 35000],
      perUnit: false
    },
    {
      id: 'unknown',
      title: 'Нужна консультация',
      hint: 'Не знаю, что требуется',
      price: [0, 0],
      perUnit: false
    }
  ],

  quantityOptions: [
    { id: 'q1', label: '1', min: 1, max: 1 },
    { id: 'q2', label: '2', min: 2, max: 2 },
    { id: 'q3', label: '3-5', min: 3, max: 5 },
    { id: 'q6', label: '6 и больше', min: 6, max: 6 }
  ],

  priorityOptions: ['Цена', 'Срок', 'Эстетика', 'Пока просто узнаю'],
  methodOptions: ['Телефон', 'WhatsApp', 'Telegram'],

  resultTitle: 'Ориентировочная стоимость',
  resultNote: 'Точную стоимость и план лечения определит врач после консультации.',
  leadTitle: 'Запишем на консультацию',
  leadText: 'Оставьте контакты: администратор перезвонит, ответит на вопросы и предложит удобное время.',
  consentText: 'Согласен(на) на обработку персональных данных',
  successTitle: 'Заявка принята',
  successText: 'Спасибо! В рабочее время с вами свяжется администратор клиники.',

  disclaimer: 'Расчёт ориентировочный и не является публичной офертой.',
  medicalDisclaimer: 'Имеются противопоказания. Необходима консультация специалиста.',

  // Если задать URL, заявка уйдёт POST-запросом в CRM/сейлз-бот. В демо пусто.
  webhookUrl: ''
};
