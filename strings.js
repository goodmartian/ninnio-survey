// Page texts outside the questions. Language: ?lang=, then the saved choice, then the browser.
export const UI = {
  en: {
    title: 'Ninnio · Parent survey',
    kicker: 'Parent survey',
    heroTitle: 'Help us build a baby monitor you can trust',
    heroText: 'We are making Ninnio, a baby monitor from two phones. Tell us how your nights really go. It takes about 5 minutes, mostly quick taps.',
    heroFacts: ['About 5 minutes', 'Anonymous', 'Results open to everyone'],
    start: 'Start',
    next: 'Next',
    back: 'Back',
    send: 'Send answers',
    sending: 'Sending…',
    stepOf: (i, n) => `Step ${i} of ${n}`,
    required: 'Please answer this one',
    pickUpTo: (n) => `You can pick up to ${n}`,
    thanksTitle: 'Thank you!',
    thanksText: 'Your answers are in. Here is what parents have said so far.',
    thanksSaved: 'Your answers are saved on this device and will be sent as soon as you are online.',
    share: 'Share with a parent friend',
    shareText: 'A 5‑minute survey about baby monitors. It helps build a better one.',
    copied: 'Link copied',
    seeAll: 'See all results',
    parents: (n) => `${n} ${n === 1 ? 'parent' : 'parents'}`,
    sample: 'Sample data: the survey is not live yet',
    noData: 'Results will appear here once parents start answering.',
    privacy: 'We store your answers to plan the app. Email is optional, used only to invite you to try Ninnio and deleted on request. No ads, no selling data.',
    resultsTitle: 'What parents told us',
    resultsLead: 'Live answers from the Ninnio parent survey. Personal answers (country, stories, emails) are not shown here.',
    takeSurvey: 'Take the survey',
    mean: 'average',
    table: 'Show as table',
    answer: 'Answer',
    share_: 'Share',
    count: 'Parents',
    loadError: 'Could not load results. Please try again later.',
    already: 'You have already answered. Thank you!',
    again: 'Answer again',
    otherPlaceholder: 'Tell us in a few words',
  },
  ru: {
    title: 'Ninnio · Опрос для родителей',
    kicker: 'Опрос для родителей',
    heroTitle: 'Помогите сделать радионяню, которой можно доверять',
    heroText: 'Мы делаем Ninnio: радионяню из двух телефонов. Расскажите, как на самом деле проходят ваши ночи. Это около 5 минут, в основном быстрые нажатия.',
    heroFacts: ['Около 5 минут', 'Анонимно', 'Итоги открыты всем'],
    start: 'Начать',
    next: 'Дальше',
    back: 'Назад',
    send: 'Отправить',
    sending: 'Отправляем…',
    stepOf: (i, n) => `Шаг ${i} из ${n}`,
    required: 'Ответьте, пожалуйста, на этот вопрос',
    pickUpTo: (n) => `Можно выбрать до ${n}`,
    thanksTitle: 'Спасибо!',
    thanksText: 'Ответы получены. Вот что уже сказали родители.',
    thanksSaved: 'Ответы сохранены на этом устройстве и уйдут, как только появится интернет.',
    share: 'Поделиться с друзьями-родителями',
    shareText: 'Опрос о радионянях на 5 минут. Помогает сделать радионяню лучше.',
    copied: 'Ссылка скопирована',
    seeAll: 'Все результаты',
    parents: (n) => `${n} ${plural(n, 'родитель', 'родителя', 'родителей')}`,
    sample: 'Пример данных: опрос ещё не запущен',
    noData: 'Результаты появятся, когда родители начнут отвечать.',
    privacy: 'Ответы нужны нам, чтобы планировать приложение. Email необязателен: только чтобы позвать вас попробовать Ninnio, удалим по просьбе. Без рекламы и продажи данных.',
    resultsTitle: 'Что рассказали родители',
    resultsLead: 'Ответы из опроса Ninnio в реальном времени. Личные ответы (страна, истории, email) здесь не показываются.',
    takeSurvey: 'Пройти опрос',
    mean: 'в среднем',
    table: 'Показать таблицей',
    answer: 'Ответ',
    share_: 'Доля',
    count: 'Родителей',
    loadError: 'Не удалось загрузить результаты. Попробуйте позже.',
    already: 'Вы уже ответили. Спасибо!',
    again: 'Ответить ещё раз',
    otherPlaceholder: 'Напишите в двух словах',
  },
};

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  const saved = localStorage.getItem('ninnio.lang');
  const nav = (navigator.language || 'en').slice(0, 2);
  const lang = q || saved || (nav === 'ru' ? 'ru' : 'en');
  return UI[lang] ? lang : 'en';
}

export function setLang(lang) {
  localStorage.setItem('ninnio.lang', lang);
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  location.replace(url);
}
