// Survey content. Every text is {en, ru}. Ids are stable: they become Sheet columns.
// Kinds: single, multi (max), scale (1..5), grid (rows x levels), text, email, check.
// Charts read the same data, so a new option shows up in results by itself.

const AGREE = [
  { id: '1', en: 'Strongly disagree', ru: 'Совсем не согласен' },
  { id: '2', en: 'Disagree', ru: 'Скорее нет' },
  { id: '3', en: 'Not sure', ru: 'Не знаю' },
  { id: '4', en: 'Agree', ru: 'Скорее да' },
  { id: '5', en: 'Strongly agree', ru: 'Полностью согласен' },
];

const NEED = [
  { id: 'must', en: 'Must have', ru: 'Обязательно' },
  { id: 'nice', en: 'Nice to have', ru: 'Было бы неплохо' },
  { id: 'no', en: "Don't need", ru: 'Не нужно' },
];

export const STEPS = [
  {
    id: 'you',
    art: 'family',
    title: { en: 'About you', ru: 'О вас' },
    lead: { en: 'A few quick facts, so we know who we are building for.', ru: 'Пара фактов, чтобы понимать, для кого мы делаем приложение.' },
    questions: [
      {
        id: 'role', kind: 'single', required: true,
        q: { en: 'You are…', ru: 'Вы…' },
        options: [
          { id: 'mom', en: 'Mom', ru: 'Мама' },
          { id: 'dad', en: 'Dad', ru: 'Папа' },
          { id: 'expecting', en: 'Expecting a baby', ru: 'Ждём малыша' },
          { id: 'grand', en: 'Grandparent', ru: 'Бабушка или дедушка' },
          { id: 'carer', en: 'Nanny or other carer', ru: 'Няня или другой взрослый' },
        ],
      },
      {
        id: 'age', kind: 'single', ordered: true, required: true,
        q: { en: 'How old is your youngest?', ru: 'Сколько лет младшему ребёнку?' },
        options: [
          { id: 'unborn', en: 'Not born yet', ru: 'Ещё не родился' },
          { id: 'm0_3', en: '0–3 months', ru: '0–3 месяца' },
          { id: 'm3_12', en: '3–12 months', ru: '3–12 месяцев' },
          { id: 'y1_2', en: '1–2 years', ru: '1–2 года' },
          { id: 'y2_4', en: '2–4 years', ru: '2–4 года' },
          { id: 'y4', en: 'Older', ru: 'Старше' },
        ],
      },
      {
        id: 'first', kind: 'single',
        q: { en: 'Is this your first child?', ru: 'Это ваш первый ребёнок?' },
        options: [
          { id: 'yes', en: 'Yes', ru: 'Да' },
          { id: 'no', en: 'No', ru: 'Нет' },
        ],
      },
      {
        id: 'sleep', kind: 'single',
        q: { en: 'Where does your baby sleep at night?', ru: 'Где ребёнок спит ночью?' },
        options: [
          { id: 'own', en: 'In their own room', ru: 'В своей комнате' },
          { id: 'ours', en: 'In our room, own crib', ru: 'В нашей комнате, в кроватке' },
          { id: 'bed', en: 'In our bed', ru: 'С нами в кровати' },
          { id: 'mix', en: 'It changes', ru: 'По-разному' },
        ],
      },
      {
        id: 'os', kind: 'single', required: true,
        q: { en: 'Your phone is…', ru: 'Ваш телефон…' },
        options: [
          { id: 'ios', en: 'iPhone', ru: 'iPhone' },
          { id: 'android', en: 'Android', ru: 'Android' },
          { id: 'both', en: 'We have both at home', ru: 'Дома есть оба' },
        ],
      },
      {
        id: 'adults', kind: 'single',
        q: { en: 'How many adults listen to the monitor?', ru: 'Сколько взрослых слушают радионяню?' },
        options: [
          { id: '1', en: 'Just me', ru: 'Только я' },
          { id: '2', en: 'Two of us', ru: 'Двое' },
          { id: '3', en: 'Three or more', ru: 'Трое и больше' },
        ],
      },
      {
        id: 'country', kind: 'text', short: true,
        q: { en: 'Which country do you live in?', ru: 'В какой стране вы живёте?' },
        placeholder: { en: 'e.g. Germany', ru: 'например, Грузия' },
      },
    ],
  },
  {
    id: 'now',
    art: 'monitor',
    title: { en: 'Your monitor today', ru: 'Ваша радионяня сейчас' },
    lead: { en: 'What you use now, even if it is just an open door.', ru: 'Чем пользуетесь сейчас, даже если это просто открытая дверь.' },
    questions: [
      {
        id: 'current', kind: 'multi', required: true,
        q: { en: 'What do you use to hear your baby?', ru: 'Как вы слышите ребёнка?' },
        hint: { en: 'Pick all that apply', ru: 'Можно несколько' },
        options: [
          { id: 'audio', en: 'Audio monitor (two units)', ru: 'Аудио-радионяня (два блока)' },
          { id: 'video', en: 'Video monitor with its own screen', ru: 'Видеоняня со своим экраном' },
          { id: 'smart', en: 'Smart monitor with an app (Nanit, Owlet, Miku…)', ru: 'Умная камера с приложением (Nanit, Owlet, Miku…)' },
          { id: 'phones', en: 'An app on two phones or a tablet', ru: 'Приложение на двух телефонах или планшете' },
          { id: 'cam', en: 'A home Wi‑Fi camera', ru: 'Домашняя Wi‑Fi камера' },
          { id: 'none', en: 'Nothing: I keep the door open', ru: 'Ничего: оставляю дверь открытой' },
        ],
      },
      {
        id: 'happy', kind: 'scale', show: (a) => a.current && !(a.current.length === 1 && a.current[0] === 'none'),
        q: { en: 'How happy are you with it?', ru: 'Насколько вы довольны?' },
        ends: [{ en: 'Not at all', ru: 'Совсем нет' }, { en: 'Love it', ru: 'Очень' }],
      },
      {
        id: 'quit', kind: 'single',
        q: { en: 'Have you ever stopped using a monitor or monitor app?', ru: 'Бросали ли вы радионяню или приложение-радионяню?' },
        options: [
          { id: 'app', en: 'Yes, an app', ru: 'Да, приложение' },
          { id: 'device', en: 'Yes, a device', ru: 'Да, устройство' },
          { id: 'no', en: 'No', ru: 'Нет' },
        ],
      },
      {
        id: 'why_quit', kind: 'multi', show: (a) => a.quit === 'app' || a.quit === 'device',
        q: { en: 'Why did you stop?', ru: 'Почему бросили?' },
        hint: { en: 'Pick all that apply', ru: 'Можно несколько' },
        options: [
          { id: 'drop', en: 'The connection kept dropping', ru: 'Постоянно пропадала связь' },
          { id: 'false', en: 'Too many false alarms', ru: 'Слишком много ложных тревог' },
          { id: 'missed', en: 'It missed a cry', ru: 'Пропустила плач' },
          { id: 'battery', en: 'Drained the battery', ru: 'Сажала батарею' },
          { id: 'lag', en: 'Sound came late', ru: 'Звук приходил с задержкой' },
          { id: 'price', en: 'Too expensive', ru: 'Слишком дорого' },
          { id: 'setup', en: 'Hard to set up', ru: 'Сложно настроить' },
          { id: 'privacy', en: 'Privacy worries', ru: 'Беспокоила приватность' },
          { id: 'outgrew', en: 'We did not need it anymore', ru: 'Стало не нужно' },
        ],
      },
      {
        id: 'when', kind: 'multi',
        q: { en: 'When do you need a monitor?', ru: 'Когда вам нужна радионяня?' },
        hint: { en: 'Pick all that apply', ru: 'Можно несколько' },
        options: [
          { id: 'night', en: 'Night sleep', ru: 'Ночной сон' },
          { id: 'naps', en: 'Daytime naps', ru: 'Дневной сон' },
          { id: 'yard', en: 'When I am outside: yard, balcony, neighbour', ru: 'Когда я вне квартиры: двор, балкон, соседи' },
          { id: 'travel', en: 'Travel: hotels, grandparents', ru: 'В поездках: отель, бабушка' },
        ],
      },
      {
        id: 'nursery', kind: 'single',
        q: { en: 'For a phone‑to‑phone monitor, what would stay in the nursery?', ru: 'Если радионяня из двух телефонов, что останется в детской?' },
        options: [
          { id: 'old', en: 'An old phone', ru: 'Старый телефон' },
          { id: 'tablet', en: 'A tablet', ru: 'Планшет' },
          { id: 'main', en: "One of our main phones", ru: 'Один из наших основных телефонов' },
          { id: 'buy', en: "I'd buy a cheap one", ru: 'Куплю недорогой' },
          { id: 'none', en: 'We have nothing spare', ru: 'Лишнего ничего нет' },
        ],
      },
    ],
  },
  {
    id: 'fears',
    art: 'moon',
    title: { en: 'What keeps you up', ru: 'Что не даёт спать' },
    lead: { en: 'The worries are what we design around.', ru: 'Мы проектируем вокруг этих тревог.' },
    questions: [
      {
        id: 'anxious', kind: 'scale', required: true,
        q: { en: 'How anxious do you feel about your baby at night?', ru: 'Насколько вы тревожитесь за ребёнка ночью?' },
        ends: [{ en: 'Calm', ru: 'Спокойно' }, { en: 'Very anxious', ru: 'Очень' }],
      },
      {
        id: 'fears', kind: 'multi', max: 3, required: true,
        q: { en: 'What worries you most about a baby monitor?', ru: 'Что больше всего тревожит в радионяне?' },
        hint: { en: 'Up to 3', ru: 'До трёх' },
        options: [
          { id: 'miss', en: 'Missing a cry', ru: 'Пропустить плач' },
          { id: 'drop', en: 'The link drops and I am not told', ru: 'Связь пропадает, а я не знаю' },
          { id: 'false', en: 'Waking up for every sigh', ru: 'Просыпаться от каждого вздоха' },
          { id: 'battery', en: 'Battery dies overnight', ru: 'Батарея садится за ночь' },
          { id: 'privacy', en: 'Sound or video going to the cloud, hacks', ru: 'Звук или видео уходят в облако, взлом' },
          { id: 'lag', en: 'Delay: I hear it too late', ru: 'Задержка: слышу слишком поздно' },
          { id: 'setup', en: 'Setup is a hassle', ru: 'Сложно настроить' },
          { id: 'radiation', en: 'Radiation near the baby', ru: 'Излучение рядом с ребёнком' },
          { id: 'blind', en: 'Not knowing how the night went', ru: 'Не знать, как прошла ночь' },
        ],
      },
      {
        id: 'story', kind: 'text',
        q: { en: 'Has a monitor ever let you down? What happened?', ru: 'Подводила ли вас радионяня? Что случилось?' },
        placeholder: { en: 'Optional, but the most useful answer for us', ru: 'Необязательно, но для нас это самый ценный ответ' },
      },
    ],
  },
  {
    id: 'features',
    art: 'heart',
    title: { en: 'What matters', ru: 'Что важно' },
    lead: { en: 'Be strict: everything sounds nice, but what would you really miss?', ru: 'Будьте строги: всё звучит неплохо, но без чего правда не обойтись?' },
    questions: [
      {
        id: 'need', kind: 'grid', levels: NEED, required: true,
        q: { en: 'How much do you need…', ru: 'Насколько вам нужно…' },
        rows: [
          { id: 'cry', en: 'An alert only when the baby really cries', ru: 'Сигнал, только когда ребёнок правда плачет' },
          { id: 'silent', en: 'A loud alarm even in silent mode', ru: 'Громкий сигнал даже в беззвучном режиме' },
          { id: 'drop', en: 'A warning when the link drops', ru: 'Предупреждение, если связь пропала' },
          { id: 'offline', en: 'Works on home Wi‑Fi with no internet', ru: 'Работает по домашнему Wi‑Fi без интернета' },
          { id: 'away', en: 'Works when I am away, over mobile data', ru: 'Работает, когда я не дома, через мобильный интернет' },
          { id: 'listen', en: 'Listen live', ru: 'Слушать в реальном времени' },
          { id: 'video', en: 'Video', ru: 'Видео' },
          { id: 'talk', en: 'Talk to the baby', ru: 'Говорить с ребёнком' },
          { id: 'sounds', en: 'Lullabies and white noise on the baby phone', ru: 'Колыбельные и белый шум на телефоне в детской' },
          { id: 'history', en: 'Night history: when and how long the baby cried', ru: 'История ночи: когда и сколько плакал' },
          { id: 'two', en: 'Both parents get alerts', ru: 'Сигнал получают оба родителя' },
          { id: 'noacc', en: 'No sign‑up needed', ru: 'Без регистрации' },
        ],
      },
      {
        id: 'top', kind: 'single', required: true,
        q: { en: 'If you could keep only one, which would it be?', ru: 'Если оставить что-то одно, что выберете?' },
        options: [
          { id: 'cry', en: 'Cry alert', ru: 'Сигнал о плаче' },
          { id: 'drop', en: 'Knowing for sure the link is alive', ru: 'Точно знать, что связь есть' },
          { id: 'listen', en: 'Listen live', ru: 'Слушать в реальном времени' },
          { id: 'video', en: 'Video', ru: 'Видео' },
          { id: 'talk', en: 'Talk to the baby', ru: 'Говорить с ребёнком' },
          { id: 'sounds', en: 'Lullabies and white noise', ru: 'Колыбельные и белый шум' },
          { id: 'history', en: 'Night history', ru: 'История ночи' },
        ],
      },
      {
        id: 'camera', kind: 'single',
        q: { en: 'When do you want to see video?', ru: 'Когда вам нужно видео?' },
        options: [
          { id: 'all', en: 'All night on a screen', ru: 'Всю ночь на экране' },
          { id: 'check', en: 'Only when I check or the baby cries', ru: 'Только когда проверяю или ребёнок плачет' },
          { id: 'never', en: 'I do not need video', ru: 'Видео не нужно' },
        ],
      },
      {
        id: 'nocloud', kind: 'single',
        q: { en: 'If all sound stayed inside your home, never in the cloud, would you be…', ru: 'Если весь звук остаётся дома и не уходит в облако, вы бы…' },
        options: [
          { id: 'much', en: 'Much more likely to try it', ru: 'Гораздо охотнее попробовали' },
          { id: 'bit', en: 'A bit more likely', ru: 'Чуть охотнее' },
          { id: 'same', en: 'It makes no difference', ru: 'Без разницы' },
        ],
      },
    ],
  },
  {
    id: 'take',
    art: 'scales',
    title: { en: 'Your take', ru: 'Ваше мнение' },
    lead: { en: 'Things other parents told us. Do you agree?', ru: 'Так говорили другие родители. Вы согласны?' },
    questions: [
      {
        id: 'agree', kind: 'grid', levels: AGREE, compact: true, required: true,
        q: { en: 'How much do you agree?', ru: 'Насколько вы согласны?' },
        rows: [
          { id: 'spare', en: 'I would rather use a spare phone than buy another gadget.', ru: 'Лучше использовать старый телефон, чем покупать ещё одно устройство.' },
          { id: 'trust', en: 'I only trust a monitor that tells me when the connection is lost.', ru: 'Доверяю только радионяне, которая сообщает о потере связи.' },
          { id: 'local', en: "Sound from my baby's room should never leave my home.", ru: 'Звук из детской не должен покидать мой дом.' },
          { id: 'quiet', en: 'I want silence until my baby really needs me, not a constant stream.', ru: 'Хочу тишину, пока я правда не нужен, а не постоянный звук.' },
          { id: 'simple', en: 'A simple "baby is asleep" screen helps me more than detailed sleep charts.', ru: 'Простой экран «малыш спит» помогает больше, чем подробные графики сна.' },
          { id: 'second', en: 'A second parent should not cost extra.', ru: 'Второй родитель не должен стоить дополнительно.' },
        ],
      },
    ],
  },
  {
    id: 'pay',
    art: 'jar',
    title: { en: 'Fair price', ru: 'Честная цена' },
    lead: {
      en: 'Ninnio turns two phones into a baby monitor. It hears a real cry on the phone itself, rings even in silent mode and warns you if the link drops.',
      ru: 'Ninnio превращает два телефона в радионяню. Плач распознаётся прямо на телефоне, сигнал звонит даже в беззвучном режиме, а при потере связи вы узнаете сразу.',
    },
    questions: [
      {
        id: 'plan', kind: 'single', required: true,
        q: { en: 'If you paid for it, which would you choose?', ru: 'Если бы вы платили, что бы выбрали?' },
        hint: { en: 'Prices in your local currency would be similar', ru: 'В вашей валюте цена была бы похожей' },
        options: [
          { id: 'month', en: '$4.99 a month', ru: '$4.99 в месяц' },
          { id: 'year', en: '$39.99 a year', ru: '$39.99 в год' },
          { id: 'life', en: '$69.99 once, forever', ru: '$69.99 один раз, навсегда' },
          { id: 'free', en: 'I would only use a free version', ru: 'Только бесплатная версия' },
        ],
      },
      {
        id: 'fair', kind: 'single', ordered: true,
        q: { en: 'What would feel fair for a whole year of Ninnio?', ru: 'Какая цена за год Ninnio кажется честной?' },
        options: [
          { id: '0', en: 'Nothing', ru: 'Ноль' },
          { id: 'lt10', en: 'Under $10', ru: 'До $10' },
          { id: '10_24', en: '$10–24', ru: '$10–24' },
          { id: '25_49', en: '$25–49', ru: '$25–49' },
          { id: '50', en: '$50 or more', ru: '$50 и больше' },
        ],
      },
      {
        id: 'try', kind: 'scale', required: true,
        q: { en: 'How likely are you to try Ninnio?', ru: 'Насколько вероятно, что вы попробуете Ninnio?' },
        ends: [{ en: 'Unlikely', ru: 'Вряд ли' }, { en: 'Very likely', ru: 'Точно' }],
      },
    ],
  },
  {
    id: 'last',
    art: 'letter',
    title: { en: 'Last thing', ru: 'И последнее' },
    lead: { en: 'Both are optional.', ru: 'Оба поля необязательны.' },
    questions: [
      {
        id: 'more', kind: 'text',
        q: { en: 'Anything else we should know?', ru: 'Что ещё нам стоит знать?' },
        placeholder: { en: 'Ideas, wishes, a monitor you love…', ru: 'Идеи, пожелания, радионяня, которую вы любите…' },
      },
      {
        id: 'email', kind: 'email',
        q: { en: 'Email, if you want early access', ru: 'Email, если хотите ранний доступ' },
        placeholder: { en: 'you@example.com', ru: 'you@example.com' },
      },
      {
        id: 'talk', kind: 'check', show: (a) => !!a.email,
        q: { en: 'I am happy to chat for 20 minutes about it', ru: 'Готов(а) поговорить 20 минут' },
      },
    ],
  },
];

// Questions the public results page leaves out: they can hold personal text.
export const PRIVATE = new Set(['country', 'story', 'more', 'email', 'talk']);

// What the thank-you screen shows: the questions most parents care to compare.
export const HIGHLIGHTS = ['top', 'fears', 'plan'];
