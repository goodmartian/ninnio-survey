// Survey content. Every text is {en, ru}. Ids are stable: they become Sheet columns.
// Kinds: single, multi (max), scale (1..5), grid (rows x levels), text, email, check, note.
// Rules we follow (Pew "Writing survey questions", the Mom Test):
// - ask what people did, not what they would do; hypotheticals only for trade-offs;
// - every question fits everyone who sees it: branches hide what does not apply;
// - one idea per question, no agree/disagree statements: a choice between two real options instead;
// - unordered options (and the two sides of a choice) are shuffled per person; "something else" stays last;
// - the product pitch comes only after the neutral questions; personal details last.
// Charts read the same data, so a new option shows up in results by itself.

const MONITORS = ['audio', 'video', 'smart', 'phones', 'cam'];
const born = (a) => a.age && a.age !== 'unborn';
const usesMonitor = (a) => (a.current || []).some((x) => MONITORS.includes(x));
const other = { id: 'other', en: 'Something else', ru: 'Другое', fixed: true };

const NEED = [
  { id: 'must', en: 'Must have', ru: 'Обязательно' },
  { id: 'nice', en: 'Nice to have', ru: 'Было бы неплохо' },
  { id: 'no', en: "Don't need", ru: 'Не нужно' },
];
const NOPREF = { id: 'none', en: 'No preference', ru: 'Без разницы', fixed: true };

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
          { id: 'grand', en: 'Grandparent', ru: 'Бабушка или дедушка' },
          { id: 'carer', en: 'Nanny or other carer', ru: 'Няня' },
          other,
        ],
      },
      {
        id: 'age', kind: 'single', ordered: true, required: true,
        q: { en: 'How old is your youngest child?', ru: 'Сколько лет вашему младшему ребёнку?' },
        options: [
          { id: 'unborn', en: 'We are expecting', ru: 'Мы ждём малыша' },
          { id: 'm0_3', en: '0–3 months', ru: '0–3 месяца' },
          { id: 'm3_12', en: '3–12 months', ru: '3–12 месяцев' },
          { id: 'y1_2', en: '1–2 years', ru: '1–2 года' },
          { id: 'y2_4', en: '2–4 years', ru: '2–4 года' },
          { id: 'y4', en: 'Older', ru: 'Старше' },
        ],
      },
      {
        id: 'first', kind: 'single', ordered: true,
        q: { en: 'Is this your first child?', ru: 'Это ваш первый ребёнок?' },
        options: [
          { id: 'yes', en: 'Yes', ru: 'Да' },
          { id: 'no', en: 'No', ru: 'Нет' },
        ],
      },
      {
        id: 'adults', kind: 'single', show: born,
        q: { en: 'Who gets up to the baby at night?', ru: 'Кто встаёт к ребёнку ночью?' },
        options: [
          { id: '1', en: 'Mostly one of us', ru: 'В основном кто-то один' },
          { id: '2', en: 'Two of us take turns', ru: 'Двое по очереди' },
          { id: '3', en: 'Others help too: grandparent, nanny', ru: 'Помогают ещё: бабушка, няня' },
        ],
      },
      {
        id: 'devices', kind: 'multi', required: true, shuffle: false,
        q: { en: 'Which devices do you have at home?', ru: 'Какие устройства есть у вас дома?' },
        hint: { en: 'Pick all that apply, old ones too', ru: 'Можно несколько, старые тоже' },
        options: [
          { id: 'iphone', en: 'iPhone', ru: 'iPhone' },
          { id: 'android', en: 'Android phone', ru: 'Телефон на Android' },
          { id: 'ipad', en: 'iPad', ru: 'iPad' },
          { id: 'android_tab', en: 'Android tablet', ru: 'Планшет на Android' },
          other,
        ],
      },
    ],
  },
  {
    id: 'nights',
    art: 'moon',
    title: { en: 'Your nights', ru: 'Ваши ночи' },
    lead: { en: 'How it really goes, even if you use nothing at all.', ru: 'Как всё происходит на самом деле, даже если вы ничем не пользуетесь.' },
    questions: [
      {
        id: 'current', kind: 'multi', required: true,
        q: {
          en: 'How do you hear your baby when you are in another room?',
          ru: 'Как вы слышите ребёнка, когда вы в другой комнате?',
        },
        hint: { en: 'Pick all that apply. Expecting? Pick what you plan.', ru: 'Можно несколько. Ждёте малыша? Выберите, что планируете.' },
        options: [
          { id: 'audio', en: 'Audio baby monitor', ru: 'Аудио-радионяня' },
          { id: 'video', en: 'Video monitor with its own screen', ru: 'Видеоняня со своим экраном' },
          { id: 'smart', en: 'Smart monitor with an app (Nanit, Owlet…)', ru: 'Умная камера с приложением (Nanit, Owlet…)' },
          { id: 'phones', en: 'A monitor app on two phones or a tablet', ru: 'Приложение-радионяня на двух телефонах или планшете' },
          { id: 'cam', en: 'A regular home Wi‑Fi camera', ru: 'Обычная домашняя Wi‑Fi камера' },
          { id: 'none', en: 'Nothing: open door, or the baby sleeps next to us', ru: 'Ничем: открытая дверь, или ребёнок спит рядом', fixed: true },
          other,
          { id: 'undecided', en: 'We have not decided yet', ru: 'Ещё не решили', fixed: true },
        ],
      },
      {
        id: 'when', kind: 'multi', show: born,
        q: { en: 'When are you out of earshot of your sleeping baby?', ru: 'Когда вы не слышите спящего ребёнка?' },
        hint: { en: 'Pick all that apply', ru: 'Можно несколько' },
        options: [
          { id: 'night', en: 'At night: we sleep in another room', ru: 'Ночью: мы спим в другой комнате' },
          { id: 'evening', en: 'In the evening, after bedtime', ru: 'Вечером, после укладывания' },
          { id: 'naps', en: 'During daytime naps', ru: 'Во время дневного сна' },
          { id: 'yard', en: 'Outside: yard, balcony, a neighbour', ru: 'Снаружи: двор, балкон, соседи' },
          { id: 'travel', en: 'Away: hotels, grandparents', ru: 'В гостях: отель, бабушка' },
          { id: 'never', en: 'Hardly ever: the baby is always near me', ru: 'Почти никогда: ребёнок всегда рядом', fixed: true },
        ],
      },
      {
        id: 'anxious', kind: 'scale', required: true,
        q: { en: 'How anxious do you feel about your baby at night?', ru: 'Насколько вы тревожитесь за ребёнка ночью?' },
        ends: [{ en: 'Calm', ru: 'Спокойно' }, { en: 'Very anxious', ru: 'Очень' }],
      },
      {
        id: 'quit', kind: 'single', show: born,
        q: { en: 'Have you ever stopped using a baby monitor or monitor app?', ru: 'Бывало, что вы перестали пользоваться радионяней или приложением?' },
        options: [
          { id: 'app', en: 'Yes, an app', ru: 'Да, приложением' },
          { id: 'device', en: 'Yes, a device', ru: 'Да, устройством' },
          { id: 'no', en: 'No', ru: 'Нет', fixed: true },
        ],
      },
      {
        id: 'why_quit', kind: 'multi', show: (a) => a.quit === 'app' || a.quit === 'device',
        q: { en: 'Why did you stop?', ru: 'Почему перестали?' },
        hint: { en: 'Pick all that apply', ru: 'Можно несколько' },
        options: [
          { id: 'drop', en: 'The connection kept dropping', ru: 'Постоянно пропадала связь' },
          { id: 'false', en: 'Too many false alarms', ru: 'Слишком много ложных тревог' },
          { id: 'missed', en: 'It missed a cry', ru: 'Пропустила плач' },
          { id: 'battery', en: 'It drained the battery', ru: 'Сажала батарею' },
          { id: 'lag', en: 'The sound came late', ru: 'Звук приходил с задержкой' },
          { id: 'price', en: 'Too expensive', ru: 'Слишком дорого' },
          { id: 'setup', en: 'Hard to set up', ru: 'Сложно настроить' },
          { id: 'privacy', en: 'Privacy worries', ru: 'Беспокоила приватность' },
          { id: 'outgrew', en: 'We did not need it anymore', ru: 'Стало не нужно' },
          other,
        ],
      },
    ],
  },
  {
    id: 'monitor',
    art: 'monitor',
    show: usesMonitor,
    title: { en: 'Your monitor', ru: 'Ваша радионяня' },
    lead: { en: 'About the monitor you use now.', ru: 'О радионяне, которой вы пользуетесь сейчас.' },
    questions: [
      {
        id: 'happy', kind: 'scale', required: true,
        q: { en: 'How well does it work for you?', ru: 'Насколько хорошо она вам подходит?' },
        ends: [{ en: 'Badly', ru: 'Плохо' }, { en: 'Perfectly', ru: 'Отлично' }],
      },
      {
        id: 'issues', kind: 'multi', required: true,
        q: { en: 'Which of these happened in the last month?', ru: 'Что из этого случалось за последний месяц?' },
        hint: { en: 'Pick all that apply', ru: 'Можно несколько' },
        options: [
          { id: 'drop', en: 'The connection dropped', ru: 'Пропадала связь' },
          { id: 'false', en: 'It woke me up for nothing', ru: 'Будила зря' },
          { id: 'late', en: 'I heard the baby late, or not through it', ru: 'Я услышал(а) ребёнка поздно или не через неё' },
          { id: 'battery', en: 'A battery died', ru: 'Села батарея' },
          { id: 'static', en: 'Noise or static kept me awake', ru: 'Шум или треск не давал спать' },
          { id: 'none', en: 'None of these', ru: 'Ничего из этого', fixed: true },
        ],
      },
      {
        id: 'story', kind: 'text',
        q: { en: 'Tell us about the last time it let you down. What happened?', ru: 'Расскажите, когда она подвела вас в последний раз. Что случилось?' },
        placeholder: { en: 'Optional, but the most useful answer for us', ru: 'Необязательно, но для нас это самый ценный ответ' },
      },
    ],
  },
  {
    id: 'matters',
    art: 'heart',
    title: { en: 'What matters', ru: 'Что важно' },
    lead: { en: 'Be strict: everything sounds nice, but what would you really miss?', ru: 'Будьте строги: всё звучит неплохо, но без чего правда не обойтись?' },
    questions: [
      {
        id: 'fears', kind: 'multi', max: 3, required: true,
        q: { en: 'What worries you most about relying on a baby monitor?', ru: 'Что больше всего тревожит, если полагаться на радионяню?' },
        hint: { en: 'Up to 3', ru: 'До трёх' },
        options: [
          { id: 'miss', en: 'Missing a cry', ru: 'Пропустить плач' },
          { id: 'drop', en: 'The link drops and I am not told', ru: 'Связь пропала, а я не знаю' },
          { id: 'false', en: 'Waking up for every sigh', ru: 'Просыпаться от каждого вздоха' },
          { id: 'battery', en: 'The battery dies overnight', ru: 'Батарея сядет за ночь' },
          { id: 'privacy', en: 'Strangers could see or hear my baby', ru: 'Чужие могут увидеть или услышать ребёнка' },
          { id: 'lag', en: 'Delay: I hear it too late', ru: 'Задержка: услышу слишком поздно' },
          { id: 'setup', en: 'Setup is a hassle', ru: 'Сложно настроить' },
          { id: 'radiation', en: 'Radiation near the baby', ru: 'Излучение рядом с ребёнком' },
          other,
          { id: 'nothing', en: 'Nothing really worries me', ru: 'Ничего особенно не тревожит', fixed: true },
        ],
      },
      {
        id: 'need', kind: 'grid', levels: NEED, required: true,
        q: { en: 'How much do you need…', ru: 'Насколько вам нужно…' },
        rows: [
          { id: 'cry', en: 'An alert only when the baby really cries', ru: 'Сигнал, только когда ребёнок правда плачет' },
          { id: 'silent', en: 'An alarm that rings even in silent mode', ru: 'Сигнал, который звонит даже в беззвучном режиме' },
          { id: 'drop', en: 'A warning when the link drops', ru: 'Предупреждение, если пропала связь' },
          { id: 'listen', en: 'Listen live', ru: 'Слушать в реальном времени' },
          { id: 'video', en: 'Video', ru: 'Видео' },
          { id: 'talk', en: 'Talk to the baby', ru: 'Говорить с ребёнком' },
          { id: 'sounds', en: 'Lullabies and white noise', ru: 'Колыбельные и белый шум' },
          { id: 'history', en: 'Night history: when and how long the baby cried', ru: 'История ночи: когда и сколько плакал' },
          { id: 'two', en: 'Alerts on two parents’ phones', ru: 'Сигнал на телефоны обоих родителей' },
        ],
      },
      {
        id: 'top', kind: 'single', required: true,
        q: { en: 'If you could keep only one, which would it be?', ru: 'Если оставить что-то одно, что выберете?' },
        options: [
          { id: 'cry', en: 'Cry alert', ru: 'Сигнал о плаче' },
          { id: 'drop', en: 'Knowing for sure the link works', ru: 'Точно знать, что связь работает' },
          { id: 'listen', en: 'Listen live', ru: 'Слушать в реальном времени' },
          { id: 'video', en: 'Video', ru: 'Видео' },
          { id: 'talk', en: 'Talk to the baby', ru: 'Говорить с ребёнком' },
          { id: 'sounds', en: 'Lullabies and white noise', ru: 'Колыбельные и белый шум' },
          { id: 'history', en: 'Night history', ru: 'История ночи' },
        ],
      },
    ],
  },
  {
    id: 'closer',
    art: 'scales',
    title: { en: 'Which is closer to you?', ru: 'Что вам ближе?' },
    lead: { en: 'There are no right answers. Pick the side you lean to.', ru: 'Правильных ответов нет. Выберите, к чему склоняетесь.' },
    questions: [
      {
        id: 'p_sound', kind: 'single',
        q: { en: 'At night I would rather…', ru: 'Ночью мне лучше…' },
        options: [
          { id: 'stream', en: 'Hear every sound from the nursery', ru: 'Слышать каждый звук из детской' },
          { id: 'quiet', en: 'Have silence until the baby really cries', ru: 'Тишина, пока ребёнок правда не заплачет' },
          NOPREF,
        ],
      },
      {
        id: 'p_video', kind: 'single', shuffle: false,
        q: { en: 'Video, for me, is…', ru: 'Видео для меня…' },
        options: [
          { id: 'all', en: 'On a screen all night', ru: 'На экране всю ночь' },
          { id: 'check', en: 'Only when I check or the baby cries', ru: 'Только когда проверяю или ребёнок плачет' },
          { id: 'never', en: 'Not needed', ru: 'Не нужно', fixed: true },
        ],
      },
      {
        id: 'p_net', kind: 'single',
        q: { en: 'Which matters more?', ru: 'Что важнее?' },
        options: [
          { id: 'away', en: 'It works when I am away from home, through the internet', ru: 'Работает, когда я не дома, через интернет' },
          { id: 'home', en: 'Sound never leaves my home: works on home Wi‑Fi only', ru: 'Звук не покидает дом: работает только по домашнему Wi‑Fi' },
          NOPREF,
        ],
      },
      {
        id: 'p_screen', kind: 'single',
        q: { en: 'In the morning I would rather see…', ru: 'Утром мне лучше видеть…' },
        options: [
          { id: 'simple', en: 'A short line: “slept well, cried twice”', ru: 'Короткую строку: «спал хорошо, плакал дважды»' },
          { id: 'charts', en: 'Detailed sleep charts and stats', ru: 'Подробные графики и статистику сна' },
          NOPREF,
        ],
      },
      {
        id: 'p_device', kind: 'single',
        q: { en: 'For the nursery I would rather…', ru: 'Для детской мне лучше…' },
        options: [
          { id: 'spare', en: 'Use a spare phone or tablet we already have', ru: 'Использовать старый телефон или планшет, который уже есть' },
          { id: 'device', en: 'Buy a dedicated monitor', ru: 'Купить отдельную радионяню' },
          NOPREF,
        ],
      },
    ],
  },
  {
    id: 'pay',
    art: 'jar',
    title: { en: 'Money', ru: 'Деньги' },
    lead: { en: 'Two quick questions about money, and one about us.', ru: 'Два коротких вопроса про деньги и один про нас.' },
    questions: [
      {
        id: 'paid', kind: 'multi', required: true,
        q: { en: 'What have you paid for since your baby arrived (or for the arrival)?', ru: 'За что вы уже платили с появлением ребёнка (или готовясь к нему)?' },
        hint: { en: 'Pick all that apply', ru: 'Можно несколько' },
        options: [
          { id: 'device', en: 'A baby monitor device', ru: 'Радионяню-устройство' },
          { id: 'monitor_sub', en: 'A subscription for a monitor (Nanit, Owlet…)', ru: 'Подписку к радионяне (Nanit, Owlet…)' },
          { id: 'monitor_app', en: 'A baby monitor app', ru: 'Приложение-радионяню' },
          { id: 'other_app', en: 'Another baby app: sleep, feeding, sounds', ru: 'Другое детское приложение: сон, кормление, звуки' },
          { id: 'none', en: 'None of these', ru: 'Ничего из этого', fixed: true },
        ],
      },
      {
        id: 'pitch', kind: 'note',
        q: {
          en: 'Ninnio turns two phones into a baby monitor. It hears a real cry on the phone itself, rings even in silent mode and warns you if the link drops.',
          ru: 'Ninnio превращает два телефона в радионяню. Плач распознаётся прямо на телефоне, сигнал звонит даже в беззвучном режиме, а при потере связи вы узнаете сразу.',
        },
      },
      {
        id: 'plan', kind: 'single', required: true, shuffle: false,
        q: { en: 'If Ninnio had a paid version, which would you pick?', ru: 'Если у Ninnio будет платная версия, что вы выберете?' },
        hint: { en: 'Prices in your currency would be similar', ru: 'В вашей валюте цена была бы похожей' },
        options: [
          { id: 'month', en: '$4.99 a month', ru: '$4.99 в месяц' },
          { id: 'year', en: '$39.99 a year', ru: '$39.99 в год' },
          { id: 'life', en: '$69.99 once, forever', ru: '$69.99 один раз, навсегда' },
          { id: 'free', en: 'Only the free version', ru: 'Только бесплатную версию' },
        ],
      },
      {
        id: 'try', kind: 'single', required: true, shuffle: false,
        q: { en: 'Would you like to try Ninnio when it is ready?', ru: 'Хотите попробовать Ninnio, когда он будет готов?' },
        options: [
          { id: 'yes', en: 'Yes, invite me', ru: 'Да, пригласите меня' },
          { id: 'maybe', en: 'Maybe later', ru: 'Может быть, позже' },
          { id: 'no', en: 'No, it is not for me', ru: 'Нет, это не для меня' },
        ],
      },
    ],
  },
  {
    id: 'last',
    art: 'letter',
    title: { en: 'Last thing', ru: 'И последнее' },
    lead: { en: 'All optional.', ru: 'Всё необязательно.' },
    questions: [
      {
        id: 'email', kind: 'email', show: (a) => a.try === 'yes' || a.try === 'maybe',
        q: { en: 'Your email for the invite', ru: 'Email для приглашения' },
        placeholder: { en: 'you@example.com', ru: 'you@example.com' },
      },
      {
        id: 'talk', kind: 'check', show: (a) => !!a.email,
        q: { en: 'I am happy to chat for 20 minutes about it', ru: 'Готов(а) поговорить 20 минут' },
      },
      {
        id: 'country', kind: 'text', short: true,
        q: { en: 'Which country do you live in?', ru: 'В какой стране вы живёте?' },
        placeholder: { en: 'e.g. Germany', ru: 'например, Грузия' },
      },
      {
        id: 'more', kind: 'text',
        q: { en: 'Anything else we should know?', ru: 'Что ещё нам стоит знать?' },
        placeholder: { en: 'Ideas, wishes, a monitor you love…', ru: 'Идеи, пожелания, радионяня, которую вы любите…' },
      },
    ],
  },
];

// Questions the public results page leaves out: they can hold personal text.
export const PRIVATE = new Set(['country', 'story', 'more', 'email', 'talk', 'other']);

// What the thank-you screen shows: the questions most parents care to compare.
export const HIGHLIGHTS = ['top', 'fears', 'p_sound'];
