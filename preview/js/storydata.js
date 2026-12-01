// Story campaign content (2.1): characters, chapters, regions, quests, keepsakes, endings, locations, dialogues.
// Dialogue functions receive S (the running PL.StoryMode) and return lines for PL.Dialogue.play.
// The hero's lines avoid gendered past-tense verbs: the hero can be anyone.
window.PL = window.PL || {};

PL.StoryData = (function () {
  const Q = () => PL.Quests;

  // Part 1 preview: chapters after Тихий Брод are shown on the map as «Скоро».
  const PLAYABLE_CHAPTERS = 10; // the whole story is playable

  const CHAPTERS = [
    'Пролог: Лесная дорога', 'Глава 1: Туманный лес', 'Глава 2: Тихий Брод', 'Глава 3: Старый склеп', 'Глава 4: Огненные копи',
    'Глава 5: Руины Пустоты', 'Глава 6: Небесные руины', 'Глава 7: Собор', 'Глава 8: Ледяная тайга', 'Финал: Источник'
  ];

  // World map. x/y are percents on the map panel; hub = where travelling there puts the hero.
  const REGIONS = [
    { id: 'road', name: 'Лесная дорога', x: 9, y: 70, chapter: 0, note: 'Дорога, по которой ты сюда попал. Она осталась за туманом.' },
    { id: 'forest', name: 'Туманный лес', x: 24, y: 56, chapter: 1, hub: { loc: 'glade', x: 380 } },
    { id: 'brod', name: 'Тихий Брод', x: 42, y: 62, chapter: 2, hub: { loc: 'brod', x: 820 } },
    { id: 'crypt', name: 'Старый склеп', x: 40, y: 30, chapter: 3, hub: { loc: 'crypt_road', x: 120 } },
    { id: 'mines', name: 'Огненные копи', x: 60, y: 76, chapter: 4, hub: { loc: 'mines_gate', x: 120 } },
    { id: 'void', name: 'Руины Пустоты', x: 63, y: 44, chapter: 5, hub: { loc: 'void_edge', x: 120 } },
    { id: 'sky', name: 'Небесные руины', x: 76, y: 18, chapter: 6, hub: { loc: 'sky_path', x: 120 } },
    { id: 'cathedral', name: 'Собор', x: 80, y: 52, chapter: 7, hub: { loc: 'cathedral_square', x: 120 } },
    { id: 'taiga', name: 'Ледяная тайга', x: 22, y: 20, chapter: 8, hub: { loc: 'taiga_camp', x: 160 } },
    { id: 'source', name: 'Источник', x: 92, y: 32, chapter: 9, hub: { loc: 'source_path', x: 120 } }
  ];

  // roads drawn between places on the world map
  const ROADS = [['road', 'forest'], ['forest', 'brod'], ['brod', 'crypt'], ['crypt', 'taiga'], ['brod', 'mines'], ['mines', 'void'], ['void', 'sky'], ['void', 'cathedral'], ['sky', 'source'], ['cathedral', 'source']];

  const NPCS = {
    rik: { name: 'Рик', nameDat: 'Рику', sprite: 'rik', tagColor: '#e8d8b0' },
    mirra: { name: 'Мирра', nameDat: 'Мирре', sprite: 'mirra', tagColor: '#ffe9a0' },
    torvald: { name: 'Торвальд', nameDat: 'Торвальду', sprite: 'torvald', tagColor: '#ffe9a0' },
    ilva: { name: 'Илва', nameDat: 'Илве', sprite: 'ilva', tagColor: '#ffe9a0' },
    danika: { name: 'Даника', nameDat: 'Данике', sprite: 'danika', tagColor: '#ffe9a0' },
    oggi: { name: 'Огги', nameDat: 'Огги', sprite: 'oggi', tagColor: '#ffe9a0' },
    tim: { name: 'Тим', nameDat: 'Тиму', sprite: 'tim', tagColor: '#ffe9a0' },
    bram: { name: 'Брам', nameDat: 'Браму', sprite: 'bram', tagColor: '#ffe9a0' },
    vale: { name: 'Эдгар Вэйл', nameDat: 'Вэйлу', sprite: 'vale', tagColor: '#a8c0ff' }
  };

  // Mentors in Тихий Брод and the classes they teach.
  const MENTORS = {
    torvald: ['warrior', 'guardian', 'spearman', 'assassin', 'monk'],
    ilva: ['mage', 'necromancer', 'cleric'],
    danika: ['archer']
  };

  const KEEPSAKES = {
    rik_compass: { name: 'Компас Рика', desc: 'Стрелка показывает куда угодно, только не на север. Рик сказал, что она знает дорогу лучше него.', from: 'Подарок Рика на дороге к Тихому Броду', bonus: { xp: 0.05 }, bonusText: '+5% опыта' },
    pack_claw: { name: 'Коготь вожака', desc: 'Огромный коготь старого вожака стаи. Тёплый, будто зверь ещё жив.', from: 'Логово вожака, Туманный лес', bonus: { crit: 0.03 }, bonusText: '+3% к шансу крита' },
    mirra_pouch: { name: 'Мешочек Мирры', desc: 'Мешочек с сушёными травами. Пахнет чьим-то домом.', from: 'Благодарность Мирры за туманник', bonus: { heal: 0.25 }, bonusText: 'Сердечки лечат на 25% сильнее' },
    oggi_spoon: { name: 'Ложка Огги', desc: 'Деревянная ложка с выжженным гусем. «Чтобы не забывал, где кормят».', from: 'Подарок Огги за посылку', bonus: { hp: 0.06 }, bonusText: '+6% к здоровью' },
    danika_feather: { name: 'Перо сокола', desc: 'Перо с лучшей стрелы Даники. На удачу — и на быстрые ноги.', from: 'Подарок Даники за волков у мельницы', bonus: { spd: 0.04 }, bonusText: '+4% к скорости' },
    tim_marble: { name: 'Шарик Тима', desc: 'Стеклянный шарик с синей искрой внутри. Самая лучшая вещь Тима.', from: 'Награда Тима за все пять тайников', bonus: { regen: 0.1 }, bonusText: '+10% к восстановлению энергии' },
    ilva_stone: { name: 'Камень с письменами', desc: 'Осколок со знаками, которые не может прочесть даже Илва.', from: 'Подарок Илвы за три древних надписи', bonus: { ability: 0.06 }, bonusText: '+6% к урону умений' },
    torvald_badge: { name: 'Значок Торвальда', desc: 'Потёртый полковой значок. Торвальд сказал, что он своё отслужил.', from: 'Благодарность Торвальда за шлем Ивара', bonus: { def: 0.06 }, bonusText: '+6% к защите' },
    vale_lens: { name: 'Линза Вэйла', desc: 'Треснувшая линза от очков картографа.', from: 'Найдена в лаборатории Вэйла, Руины Пустоты', bonus: { energy: 0.08 }, bonusText: '+8% энергии' },
    brod_key: { name: 'Ключ от дома у колодца', desc: '«Это твой дом, пока сам не решишь иначе», — сказала Мирра.', from: 'Подарок Мирры за помощь с домом у колодца', skillPoint: true, bonusText: '+1 очко навыков (один раз)' }
  };
  const KEEPSAKE_ORDER = ['rik_compass', 'pack_claw', 'mirra_pouch', 'oggi_spoon', 'danika_feather', 'tim_marble', 'ilva_stone', 'torvald_badge', 'vale_lens', 'brod_key'];

  // Six endings: three normal, three secret (conditions are never shown to the player).
  const ENDINGS = [
    { id: 'road_home', name: 'Дорога домой', secret: false },
    { id: 'brod_home', name: 'Тихий Брод — мой дом', secret: false },
    { id: 'rift_keeper', name: 'Хранитель Разлома', secret: false },
    { id: 'two_wanderers', name: 'Два странника', secret: true },
    { id: 'rik_path', name: 'Тропа Рика', secret: true },
    { id: 'farewell', name: 'Прощание с Порубежьем', secret: true }
  ];

  const QUESTS = {
    // ---------------- main ----------------
    m_prologue: {
      title: 'Лесная дорога', type: 'main', chapter: 0,
      desc: 'Обычная дорога домой. Только гроза собирается слишком быстро.',
      objectives: [{ id: 'storm', kind: 'flag', target: 'woke_at_fire', text: 'Добраться домой до грозы' }],
      rewards: { xp: 30 }
    },
    m_forest: {
      title: 'Туманный лес', type: 'main', chapter: 1,
      desc: 'Рик говорит, что к востоку есть деревня — Тихий Брод. Путь лежит через туманную чащу, где хозяйничает волчья стая.',
      objectives: [
        { id: 'thicket', kind: 'flag', target: 'enc_thicket_b', text: 'Пройти через туманную чащу' },
        { id: 'leader', kind: 'flag', target: 'pack_leader', text: 'Победить вожака стаи' },
        { id: 'brod', kind: 'flag', target: 'reached_brod', text: 'Добраться до Тихого Брода' }
      ],
      rewards: { xp: 140, statPoints: 1 }
    },
    m_brod: {
      title: 'Тихий Брод', type: 'main', chapter: 2, giver: 'mirra', turnIn: 'mirra',
      desc: 'Мирра велела познакомиться с жителями деревни, а потом вернуться к ней.',
      objectives: [
        { id: 'torvald', kind: 'talk', target: 'torvald', text: 'Познакомиться с Торвальдом в кузнице' },
        { id: 'ilva', kind: 'talk', target: 'ilva', text: 'Поговорить с книжницей Илвой' },
        { id: 'danika', kind: 'talk', target: 'danika', text: 'Найти охотницу Данику у ворот' },
        { id: 'oggi', kind: 'talk', target: 'oggi', text: 'Заглянуть в таверну к Огги' }
      ],
      rewards: { xp: 160, skillPoints: 1 },
      onComplete() {
        const d = PL.StorySave.data;
        d.chapter = Math.max(d.chapter, 3);
        if (!d.regions.includes('crypt')) d.regions.push('crypt');
        PL.StorySave.persist();
        Q().start('m_crypt');
      }
    },
    m_crypt: {
      title: 'Старый склеп', type: 'main', chapter: 3, giver: 'mirra', turnIn: 'ilva',
      desc: 'В Старом склепе к северу хранятся записи о Разломе. Но по ночам оттуда выходят мертвецы — кто-то их будит.',
      objectives: [
        { id: 'reach', kind: 'flag', target: 'reached_crypt', text: 'Добраться до Старого склепа (дорога за мельницей)' },
        { id: 'king', kind: 'flag', target: 'boss_bone_king', text: 'Упокоить того, кто правит склепом' },
        { id: 'tablets', kind: 'flag', target: 'got_tablets', text: 'Забрать древние таблички' }
      ],
      rewards: { xp: 240, statPoints: 2 },
      onComplete() {
        const d = PL.StorySave.data;
        d.chapter = Math.max(d.chapter, 4);
        if (!d.regions.includes('mines')) d.regions.push('mines');
        PL.StorySave.persist();
        Q().start('m_mines');
      }
    },
    m_mines: {
      title: 'Огненные копи', type: 'main', chapter: 4, giver: 'ilva', turnIn: 'mirra',
      desc: 'Шахтёры из Огненных копей не вернулись домой. Торвальд видел у копей чужака в синем плаще. Дорога туда — по карте.',
      objectives: [
        { id: 'bram', kind: 'talk', target: 'bram', text: 'Найти пропавших шахтёров' },
        { id: 'golem', kind: 'flag', target: 'boss_fire_golem', text: 'Пробиться в глубокий забой' }
      ],
      rewards: { xp: 320, skillPoints: 1 },
      onComplete() {
        const d = PL.StorySave.data;
        d.chapter = Math.max(d.chapter, 5);
        if (!d.regions.includes('void')) d.regions.push('void');
        PL.StorySave.persist();
        Q().start('m_void');
      }
    },
    m_void: {
      title: 'Руины Пустоты', type: 'main', chapter: 5, giver: 'mirra',
      desc: 'След Вэйла ведёт к Руинам Пустоты — месту, где, по словам Илвы, Разлом ближе всего к поверхности.',
      objectives: [{ id: 'reach', kind: 'flag', target: 'reached_void', text: 'Отправиться к Руинам Пустоты' }],
      rewards: { xp: 300 }
    },
    // ---------------- side ----------------
    s_herbs: {
      title: 'Травы для отвара', type: 'side', giver: 'mirra', turnIn: 'mirra',
      desc: 'Мирре нужен туманник — серебристая трава, что растёт только в тумане. Из неё варят отвар от лихорадки.',
      objectives: [{ id: 'herbs', kind: 'item', target: 'herb', count: 4, consume: true, text: 'Собрать туманник' }],
      rewards: { xp: 80, keepsake: 'mirra_pouch' }
    },
    s_mill: {
      title: 'Волки у мельницы', type: 'side', giver: 'danika', turnIn: 'danika',
      desc: 'Даника видела волчьи следы у старой мельницы к востоку от деревни.',
      objectives: [{ id: 'wolves', kind: 'flag', target: 'enc_mill_wolves', text: 'Прогнать волков от мельницы' }],
      rewards: { xp: 90, keepsake: 'danika_feather' }
    },
    s_parcel: {
      title: 'Посылка для Огги', type: 'side', giver: 'oggi', turnIn: 'oggi',
      desc: 'Обоз со специями для таверны застрял в Туманном лесу: возница сбежал от волков.',
      objectives: [{ id: 'parcel', kind: 'item', target: 'parcel', count: 1, consume: true, text: 'Найти посылку в туманной чаще' }],
      rewards: { xp: 70, keepsake: 'oggi_spoon' }
    },
    s_caches: {
      title: 'Тайники Тима', type: 'side', giver: 'tim', turnIn: 'tim',
      desc: 'Тим когда-то спрятал пять «кладов» и забыл где. Помнит только, что один в старом пне в чаще, а другой у мельницы.',
      objectives: [{ id: 'caches', kind: 'cache', count: 5, text: 'Найти тайники Тима' }],
      rewards: { xp: 150, keepsake: 'tim_marble' }
    },
    s_legends: {
      title: 'Легенды об Источнике', type: 'side', giver: 'ilva', turnIn: 'ilva',
      desc: 'Илва собирает древние надписи об Источнике. Она знает о трёх камнях с письменами, разбросанных по Порубежью.',
      objectives: [{ id: 'stones', kind: 'item', target: 'legend_stone', count: 3, text: 'Найти камни с древними надписями' }],
      rewards: { xp: 150, keepsake: 'ilva_stone' }
    }
  };
  const QUEST_ORDER = ['m_prologue', 'm_forest', 'm_brod', 'm_crypt', 'm_mines', 'm_void', 's_herbs', 's_mill', 's_parcel', 's_caches', 's_legends', 's_comrade', 's_ore', 's_lanterns'];

  // Story-only foes (not added to the regular modes' pools).
  const FOES = {
    forest_wolf: { id: 'forest_wolf', name: 'Лесной волк', hp: 34, dmg: 8, def: 1, spd: 185, xp: 14, behavior: 'dash', range: 40, atkCd: 1.7 },
    mushroom_man: null, // filled from PL.ENEMY_DEFS at load
    bandit_rogue: null
  };
  const PACK_LEADER = {
    id: 'pack_leader', name: 'Вожак стаи', hp: 520, dmg: 11, def: 4, spd: 120, xp: 120, arena: 'story_mist', fxColor: '#d8d0c0', projColor: '#d8d0c0',
    summonPool: null, // forest wolves, set below
    phases: [
      { hpFrac: 1.0, spdMult: 1, dmgMult: 1, attacks: ['meleeSwing', 'dashCharge'] },
      { hpFrac: 0.5, spdMult: 1.15, dmgMult: 1.1, attacks: ['meleeSwing', 'dashCharge', 'summonAdds'] }
    ]
  };
  PACK_LEADER.summonPool = [FOES.forest_wolf];
  function foe(id) {
    if (FOES[id]) return FOES[id];
    return PL.ENEMY_DEFS.find(d => d.id === id);
  }

  // ---------------- dialogue helpers ----------------
  const H = (text) => ({ who: 'hero', text });
  const N = (text) => ({ who: 'narrator', text });
  const R = (text) => ({ who: 'rik', text });
  const say = (who) => (text) => ({ who, text });

  // Choices for switching class at a mentor.
  function classChoices(S, mentor) {
    const list = MENTORS[mentor];
    const d = PL.StorySave.data;
    const out = list.map(id => ({
      text: `${PL.CLASSES[id].name}${d.hero.classId === id ? ' (сейчас)' : ''} — ур. ${d.classes[id].level}`,
      cond: () => d.hero.classId !== id,
      effect: () => S.switchClass(id)
    }));
    out.push({ text: 'Пожалуй, останусь при своём.' });
    return out;
  }

  // ---------------- NPC dialogues ----------------
  const DIALOGUES = {
    rik(S) {
      return [
        R('Туман сегодня густой, как каша у Огги. А я тебе ещё не рассказывал про Огги? Расскажу. Потом.'),
        R('Иди на восток, через чащу. Встретимся на дороге к Тихому Броду.')
      ];
    },

    mirra(S) {
      const m = say('mirra');
      const lines = [];
      if (Q().readyToTurnIn('m_brod')) {
        lines.push(m('Значит, со всеми познакомились. Хорошо. Огги, небось, уже успел рассказать, что я страшнее волков.'),
          m('Скажу прямо: я не знаю, как тебе вернуться домой. Но Илва права насчёт склепа.'),
          m('В Старом склепе к северу хранятся древние записи — о Разломе, об Источнике, о пришлых.'),
          m('Только туда теперь не пройти. По ночам из склепа выходят мертвецы. Кто-то их будит — и это не к добру.'),
          m('Отдохни. Наберись сил. Как соберёшься с силами — ступай к склепу. И... береги себя, пришлый.'),
          { effect: () => Q().complete('m_brod') });
        return lines;
      }
      if (Q().readyToTurnIn('m_mines')) {
        lines.push(m('Шахтёры дома. Жёны плачут, дети висят у отцов на шее, а Огги раздаёт суп бесплатно. Впервые на моей памяти.'),
          m('Брам рассказал про человека в синем плаще. Вэйл, значит.'),
          H('Он тоже пришлый. Тридцать лет здесь. И что-то ищет у самого Разлома.'),
          m('Тот, кто тридцать лет ищет дорогу и не находит, рано или поздно начинает ломать стены.'),
          m('Илва говорит, его след ведёт к Руинам Пустоты. Это далеко, и там... нехорошо.'),
          m('Спасибо тебе, {hero}. За всех. Отдохни перед дорогой — это не просьба.'),
          { effect: () => Q().complete('m_mines') });
        return lines;
      }
      if (Q().readyToTurnIn('s_herbs')) {
        lines.push(m('Туманник! И стебли целые, не помятые. Где только учат так бережно собирать?'),
          m('Держи. Мешочек с травами — моя бабка всегда носила такой в дорогу. Пусть и тебя бережёт.'),
          { effect: () => Q().complete('s_herbs') });
        return lines;
      }
      lines.push({
        who: 'mirra', text: S.chapter() >= 9 ? 'Источник... Возвращайся, {hero}. Слышишь? Возвращайся.' : S.chapter() >= 8 ? 'В тайге мороз такой, что слова замерзают. Возьми у Огги тёплого супа в дорогу.' : S.chapter() >= 7 ? 'Собор, значит. Береги себя, {hero}. Я серьёзно.' : S.chapter() >= 6 ? 'Горы — не лес. Там ветер сбивает с ног, а камни не прощают ошибок.' : S.chapter() >= 5 ? 'Береги себя там, у Руин. Деревне ты нужен целым.' : S.chapter() >= 4 ? 'Шахтёры — чьи-то мужья, отцы, сыновья. Верни их, если сможешь.' : S.chapter() >= 3 ? 'Ну что, пришлый? Склеп сам себя не проверит.' : 'Чего тебе, пришлый? Говори, у меня дел полно.', repeat: true,
        again: 'Что-то ещё?',
        choices: [
          { text: 'Кто вы такая?', once: true, next: [m('Мирра. За деревней приглядываю я, раз больше некому. Старосту три зимы назад унесла лихорадка.'), m('С тех пор все бегут ко мне: у кого корова захворала, у кого крыша течёт, у кого сын в лес ушёл.')] },
          { text: 'Вам нужна помощь?', once: true, cond: () => !Q().known('s_herbs'), next: [m('Помощь? Мне? ...Хотя да. Раз уж ходишь по лесу — собери мне туманника.'), m('Серебристая трава, растёт только в тумане. Четыре стебля. Отвар от лихорадки — у Тимова братишки опять жар.'), { effect: () => Q().start('s_herbs') }] },
          { text: 'Как мне вернуться домой?', once: true, next: [m('Спроси Илву, она в книгах копается. А я тебе так скажу: дом — это не дорога. Дом — это люди.'), m('Но это я так. Не слушай старуху.')] },
          { text: 'До встречи, Мирра.', end: true }
        ]
      });
      return lines;
    },

    torvald(S) {
      const t = say('torvald');
      const first = !S.flag('met_torvald');
      const lines = [];
      if (first) {
        lines.push({ effect: () => S.set('met_torvald') },
          t('Чего надо? А... Новое лицо. Мирра говорила.'),
          t('Торвальд. Двадцать лет в королевской пехоте, теперь вот — подковы да котлы.'),
          t('Если надумаешь сменить оружие — приходи. Меч, щит, копьё, кинжалы или голые кулаки. Всему научу.'),
          t('Только учти: каждое оружие — свой путь. Начинать придётся с азов, а старые навыки при тебе останутся, никуда не денутся.'));
      }
      if (Q().readyToTurnIn('s_comrade')) {
        lines.push(t('Это... его шлем. Вмятина над левым ухом — от орочьей булавы, под Красным перевалом. Я сам её выправлял.'),
          t('...'),
          t('Спасибо. Держи значок. Наш, полковой. Ивар бы одобрил — он всегда говорил, что я слишком долго держусь за старое.'),
          { effect: () => Q().complete('s_comrade') });
        return lines;
      }
      if (Q().readyToTurnIn('s_ore')) {
        lines.push(t('Огненная руда. Тёплая ещё. Из такой выходит сталь, что не тупится годами.'),
          t('Половину пущу на подковы для деревни, половину — на твою науку. Держи: кое-что покажу тебе в бою.'),
          { effect: () => Q().complete('s_ore') });
        return lines;
      }
      lines.push({
        who: 'torvald', text: first ? 'Ну, чего встал?' : 'Опять ты. Чего надо?', repeat: true, again: 'Ещё что-то?',
        choices: [
          { text: 'Тебе нужна помощь?', once: true, cond: () => S.chapter() >= 3 && !Q().known('s_comrade'), next: [t('...Ладно. Раз уж ты идёшь в склеп.'), t('Там похоронен Ивар. Мы служили вместе. Его положили с почестями — в шлеме, при значке.'), t('Если мертвецы там бродят... найди его шлем. Не хочу, чтобы его таскал какой-нибудь скелет.'), { effect: () => Q().start('s_comrade') }] },
          { text: 'Нужна руда из копей?', once: true, cond: () => S.chapter() >= 4 && !Q().known('s_ore'), next: [t('Нужна. В Огненных копях есть жилы огненной руды — красная, светится изнутри.'), t('Принеси три куска. Кузнице нужен металл, а деревне — подковы.'), { effect: () => Q().start('s_ore') }] },
          { text: 'Научи меня другому оружию.', next: () => [{ who: 'torvald', text: 'Выбирай. Только потом не ной.', choices: classChoices(S, 'torvald') }] },
          { text: 'Расскажи о себе.', once: true, next: [t('Нечего рассказывать. Служил. Воевал. Вернулся. Не все вернулись.'), t('Всё. Хватит.')] },
          { text: 'Что слышно в округе?', once: true, next: [t('Волки обнаглели — это раз. Шахтёры из Огненных копей вторую неделю не возвращаются — это два.'), t('И какой-то тип в синем плаще всё ходит, карты чертит. Не нравится он мне.')] },
          { text: 'Мне пора.', end: true }
        ]
      });
      return lines;
    },

    ilva(S) {
      const i = say('ilva');
      const lines = [];
      if (Q().readyToTurnIn('m_crypt')) {
        lines.push(i('Таблички! Настоящие! Дай, дай посмотреть...'),
          i('«Когда Источник треснет, придёт тот, кто из-за тумана. Он сможет закрыть Разлом — или распахнуть его настежь».'),
          i('Вот оно. Пришлые — не случайность. Разлом сам зовёт их. Зовёт таких, как ты.'),
          i('Но смотри: на табличках свежие царапины. Кто-то копировал их совсем недавно. Аккуратно, по линейке, как картограф.'),
          H('Человек в синем плаще. Торвальд его видел.'),
          i('И ещё... Огги говорит, шахтёры из Огненных копей так и не вернулись. А в копях — самая глубокая жила к Источнику.'),
          i('Если этот картограф ищет Источник, он будет там. Пожалуйста, будь осторожен.'),
          { effect: () => Q().complete('m_crypt') });
        return lines;
      }
      if (Q().readyToTurnIn('s_legends')) {
        lines.push(i('Все три надписи! Ты понимаешь, что это значит? Нет? Я тоже пока не понимаю. Но это прекрасно!'),
          i('Возьми этот осколок. Знаки на нём я так и не прочла — может, тебе он скажет больше.'),
          { effect: () => Q().complete('s_legends') });
        return lines;
      }
      if (!S.flag('met_ilva')) {
        lines.push({ effect: () => S.set('met_ilva') },
          i('Пришлый! Настоящий! Ой... прости. Я Илва. Собираю легенды об Источнике.'),
          i('Говорят, где-то за горами бьёт Источник — сила, что держит Порубежье. А там, где он треснул, появился Разлом.'),
          i('Через Разлом и приходят такие, как ты. Из грозы, из тумана, из ниоткуда.'),
          H('Значит, через Разлом можно вернуться домой?'),
          i('Может быть. Записи обрывочны. Но в Старом склепе к северу, говорят, хранятся древние таблички...'),
          i('А ещё я учу основам магии, некромантии и исцеления. Если захочешь — приходи.'));
      }
      lines.push({
        who: 'ilva', text: 'О чём поговорим?', repeat: true, again: 'Что-нибудь ещё?',
        choices: [
          { text: 'Научи меня магии.', next: () => [{ who: 'ilva', text: 'Какой путь тебе ближе?', choices: classChoices(S, 'ilva') }] },
          { text: 'Расскажи об Источнике.', once: true, next: [i('Источник — сердце Порубежья. Пока он цел, туман добрый, а реки текут правильно.'), i('Но последние годы Разлом растёт. Туман злеет. Пришлых становится больше.'), i('Будто кто-то... тянет за края трещины.')] },
          { text: 'Я могу помочь с легендами?', once: true, cond: () => !Q().known('s_legends'), next: [i('Правда?! Мне известно о трёх камнях с древними письменами. Один, говорят, стоит в туманной чаще.'), i('Если увидишь такой — просто перепиши знаки. Вот, держи уголёк и бумагу.'), { effect: () => Q().start('s_legends') }] },
          { text: 'До встречи, Илва.', end: true }
        ]
      });
      return lines;
    },

    danika(S) {
      const k = say('danika');
      const lines = [];
      if (Q().readyToTurnIn('s_mill')) {
        lines.push(k('Слышала вой со стороны мельницы — а потом тишина. Твоя работа?'),
          k('Неплохо для пришлого. Держи перо — с моей лучшей стрелы. Говорят, приносит лёгкий шаг.'),
          { effect: () => Q().complete('s_mill') });
        return lines;
      }
      if (!S.flag('met_danika')) {
        lines.push({ effect: () => S.set('met_danika') },
          k('Стрелы не трогай — пересчитаны.'),
          k('Даника. Охочусь, слежу за лесом. Учу стрелять тех, у кого руки не из глины.'),
          k('Волки этой осенью совсем озверели. Вчера у мельницы опять видела следы — крупные.'));
      }
      lines.push({
        who: 'danika', text: 'Ну?', repeat: true, again: 'Что ещё?',
        choices: [
          { text: 'Научи меня стрелять из лука.', next: () => [{ who: 'danika', text: 'Лук — это терпение. Не передумаешь?', choices: classChoices(S, 'danika') }] },
          { text: 'Помочь с волками у мельницы?', once: true, cond: () => !Q().known('s_mill'), next: [k('Поможешь — в долгу не останусь. Мельница к востоку, за околицей.'), k('Их там трое, не меньше. Не геройствуй.'), { effect: () => Q().start('s_mill') }] },
          { text: 'Что за вожак водил стаю?', once: true, cond: () => S.flag('pack_leader'), next: [k('Старый волк со шрамом. Я гоняла его три зимы. Ты его... в одиночку?'), k('Хм. Похоже, я тебя недооценила.')] },
          { text: 'Удачной охоты.', end: true }
        ]
      });
      return lines;
    },

    oggi(S) {
      const o = say('oggi');
      const lines = [];
      if (Q().readyToTurnIn('s_parcel')) {
        lines.push(o('Моя посылка! Перец, тмин и — о-о-о — сушёные грибы из-за гор! Ты спас мой суп!'),
          o('Вот, держи ложку. Не смейся — это знак почёта. Каждый, у кого есть ложка Огги, ест здесь как дома.'),
          { effect: () => Q().complete('s_parcel') });
        return lines;
      }
      if (!S.flag('met_oggi')) {
        lines.push({ effect: () => S.set('met_oggi') },
          o('Заходи, заходи! Таверна «Сытый гусь» — лучший и единственный суп в Тихом Броду!'),
          o('Я Огги. Всё, что творится в округе, рано или поздно доходит до моей стойки. Вместе с грязными кружками.'));
      }
      lines.push({
        who: 'oggi', text: 'Чего изволишь?', repeat: true, again: 'Ещё что-нибудь?',
        choices: [
          { text: 'Отдохнуть (восстановить силы).', effect: () => S.rest('Тарелка горячего супа и тёплая лавка. Силы восстановлены.') },
          { text: 'Какие слухи ходят?', next: () => S.chapter() >= 5
            ? [o('Шахтёры вернулись — и половина деревни теперь пьёт за твоё здоровье. За мой счёт, между прочим!'), o('А Брам клянётся, что человек в синем плаще разговаривал с големом. Вежливо. Как с лошадью.')]
            : S.chapter() >= 4
            ? [o('Склеп затих! Ни костей, ни воя. Даже Тим перестал бояться спать без свечки.'), o('Но шахтёры всё не возвращаются. Жена Брама каждый вечер стоит у дороги на юг.')]
            : S.chapter() >= 3
            ? [o('Говорят, в Старом склепе по ночам кто-то гремит костями. Мирра запретила детям даже смотреть в ту сторону.'), o('А шахтёры из Огненных копей так и не вернулись. Нехорошо это.')]
            : [o('Волки воют каждую ночь. А Торвальд опять ворчит на какого-то чужака в синем плаще.'), o('Ещё говорят, что в тумане видели огни. Но это, наверное, светлячки. Наверное.')] },
          { text: 'Тебе нужна помощь?', once: true, cond: () => !Q().known('s_parcel'), next: [o('Ох, ещё как! Обоз с моими специями застрял в Туманном лесу. Возница сбежал от волков, а посылка там осталась.'), o('Найдёшь — накормлю до отвала! Посылка в такой большой корзине, не перепутаешь.'), { effect: () => Q().start('s_parcel') }] },
          { text: 'Мне пора.', end: true }
        ]
      });
      return lines;
    },

    tim(S) {
      const t = say('tim');
      const lines = [];
      if (Q().readyToTurnIn('s_caches')) {
        lines.push(t('Все мои клады нашлись?! Даже тот, который я сам не мог найти?'),
          t('Ладно... Уговор есть уговор. Вот мой шарик. Самый лучший. Береги его.'),
          { effect: () => Q().complete('s_caches') });
        return lines;
      }
      if (!S.flag('met_tim')) {
        lines.push({ effect: () => S.set('met_tim') },
          t('Ты правда пришлый? Из-за тумана? А там есть драконы? А замки? А ты дрался с великаном?'),
          H('Помедленнее. Драконов у нас нет.'),
          t('Скукота. А у нас есть! Наверное.'));
      }
      lines.push({
        who: 'tim', text: 'Хочешь, расскажу секрет?', repeat: true, again: 'А ещё что-нибудь спросишь?',
        choices: [
          { text: 'Какой секрет?', once: true, cond: () => !Q().known('s_caches'), next: [t('Я прятал клады! Пять штук! А потом... забыл где.'), t('Один точно в старом пне в туманной чаще. Один у мельницы. А остальные — где-то далеко-далеко.'), t('Найдёшь все пять — отдам тебе свою самую лучшую вещь. Честное слово!'), { effect: () => Q().start('s_caches') }] },
          { text: 'Сколько тайников осталось?', cond: () => Q().isActive('s_caches'), next: () => [t(`Найдено ${PL.StorySave.data.secrets.caches.length} из пяти.`), t(S.chapter() >= 4 ? 'Третий я спрятал в склепе — в вазе у стены! Меня тогда Даника за ухо оттуда вытащила. А четвёртый — у Огненных копей, за старой вагонеткой.' : S.chapter() >= 3 ? 'Третий... кажется, в склепе. В вазе. Только не говори Мирре, что я туда лазил!' : 'Остальные где-то там, где я ещё не был... то есть был, но забыл.')] },
          { text: 'Беги играй, Тим.', end: true }
        ]
      });
      return lines;
    }
  };

  // ---------------- locations ----------------
  // exits: left/right -> { to, x } or { blocked: 'text' }; objects: interactables; encounters: fights.
  const herb = (id, x, loc) => ({ id, x, art: 'herb', label: 'Собрать', glint: true, cond: (S) => Q().isActive('s_herbs') && !S.flag('got_' + id), action: (S) => S.pickItem(id, 'herb', 'Туманник') });
  const cache = (id, x, art, text) => ({ id, x, art, label: 'Осмотреть', glint: true, glintDy: 10, cond: (S) => Q().isActive('s_caches') && !PL.StorySave.data.secrets.caches.includes(id), action: (S) => S.findCache(id, text) });

  const LOCATIONS = {
    road: {
      name: 'Лесная дорога', region: 'road', chapter: 0, theme: 'story_storm', width: 1300,
      opts: { seed: 3, props: [{ kind: 'stone', x: 320 }, { kind: 'bush', x: 520 }, { kind: 'stone', x: 880 }, { kind: 'fence', x: 200, len: 70 }] },
      exits: { left: { blocked: 'Дом — в другой стороне. Нужно идти вперёд.' }, right: { blocked: '...' } },
      triggers: [
        { id: 'road_intro', at: 0, run: (S) => S.scenes.roadIntro() },
        { id: 'road_oak', at: 600, run: (S) => S.say([H('Странно... Этого старого дуба у дороги я не помню.'), H('И указателя на развилке раньше не было. Неужели не тот поворот?'), H('Неважно. Вперёд, пока не полило всерьёз.')]) },
        { id: 'road_storm', at: 1000, run: (S) => S.scenes.storm() }
      ]
    },
    glade: {
      name: 'Туманный лес', region: 'forest', chapter: 1, theme: 'story_mist', width: 900,
      opts: { seed: 5, props: [{ kind: 'campfire', x: 300 }, { kind: 'stone', x: 250 }, { kind: 'stone', x: 520 }], clearings: [[200, 420]] },
      exits: { left: { blocked: 'Туман слишком густой: дорогу назад не найти.' }, right: { to: 'thicket', x: 60 } },
      npcs: [{ id: 'rik', x: 355, facing: -1, cond: (S) => !S.flag('rik_left_glade') }],
      objects: [
        { id: 'campfire', x: 300, label: 'Отдохнуть', action: (S) => S.rest('Тепло костра возвращает силы.') },
        herb('herb_glade', 640)
      ],
      triggers: [{ id: 'glade_wake', at: 0, run: (S) => S.scenes.wake() }]
    },
    thicket: {
      name: 'Туманная чаща', region: 'forest', chapter: 1, theme: 'story_mist', width: 1500,
      opts: { seed: 9, props: [{ kind: 'stone', x: 200 }, { kind: 'stone', x: 760 }, { kind: 'bush', x: 1100 }] },
      exits: { left: { to: 'glade', x: 840 }, right: { to: 'den', x: 60 } },
      objects: [
        herb('herb_thicket1', 700), herb('herb_thicket2', 1250),
        { id: 'parcel', x: 880, art: 'parcel', label: 'Поднять', glint: true, cond: (S) => Q().isActive('s_parcel') && !S.flag('got_parcel'), action: (S) => S.pickItem('parcel', 'parcel', 'Посылка Огги') },
        { id: 'cart', x: 835, art: 'cart' },
        { id: 'stone_thicket', x: 1180, art: 'runestone', label: 'Осмотреть', glint: true, glintDy: 22, cond: (S) => !S.flag('got_stone_thicket'), action: (S) => S.readStone('stone_thicket') },
        cache('cache_thicket', 330, 'stump', 'В дупле старого пня — жестяная коробка. Внутри: три пуговицы, сушёный жук и рисунок дракона.')
      ],
      encounters: [
        { id: 'thicket_a', at: 430, foes: [['forest_wolf', 700], ['forest_wolf', 760]] },
        { id: 'thicket_b', at: 960, foes: [['forest_wolf', 1230], ['forest_wolf', 1290], ['forest_wolf', 700]] }
      ],
      triggers: [{ id: 'thicket_intro', at: 0, run: (S) => S.say([H('Туман такой густой, что не видно собственных сапог.'), H('И где-то рядом воют волки. Отлично.')]) }]
    },
    den: {
      name: 'Логово вожака', region: 'forest', chapter: 1, theme: 'story_mist', width: 1000,
      opts: { seed: 13, props: [{ kind: 'stone', x: 420 }, { kind: 'stone', x: 640 }, { kind: 'stone', x: 900 }], noBushes: true },
      exits: { left: { to: 'thicket', x: 1440 }, right: { to: 'brod_road', x: 60 } },
      objects: [herb('herb_den', 180)],
      encounters: [{ id: 'den_leader', at: 360, boss: 'pack_leader', bossX: 760, scene: 'leader' }]
    },
    brod_road: {
      name: 'Дорога к Тихому Броду', region: 'forest', chapter: 1, theme: 'story_meadow', width: 1200,
      opts: { seed: 17, props: [{ kind: 'fence', x: 900, len: 120 }, { kind: 'stone', x: 640 }, { kind: 'bush', x: 300 }] },
      exits: { left: { to: 'den', x: 940 }, right: { to: 'brod', x: 70 } },
      npcs: [{ id: 'rik', x: 660, facing: -1, cond: (S) => !S.flag('rik_road_done') }],
      objects: [{ id: 'milestone', x: 690, art: 'milestone' }],
      triggers: [{ id: 'road_rik', at: 470, run: (S) => S.scenes.rikRoad() }]
    },
    brod: {
      name: 'Тихий Брод', region: 'brod', chapter: 2, theme: 'story_village', width: 1700,
      opts: {
        seed: 21, noBushes: true,
        buildings: [{ kind: 'house', x: 230 }, { kind: 'library', x: 620 }, { kind: 'tavern', x: 1010 }, { kind: 'smithy', x: 1390 }],
        props: [{ kind: 'well', x: 820 }, { kind: 'stall', x: 470 }, { kind: 'fence', x: 1600, len: 90 }, { kind: 'bush', x: 60 }, { kind: 'bush', x: 1200 }]
      },
      exits: { left: { to: 'brod_road', x: 1140 }, right: { to: 'mill', x: 70 } },
      npcs: [
        { id: 'mirra', x: 300, facing: 1 },
        { id: 'ilva', x: 680, facing: -1 },
        { id: 'tim', x: 880, facing: -1 },
        { id: 'danika', x: 1560, facing: -1 }
      ],
      objects: [
        { id: 'door_tavern', x: 1010, label: 'Войти', door: true, action: (S) => S.goTo('tavern', 90) },
        { id: 'door_smithy', x: 1390, label: 'Войти', door: true, action: (S) => S.goTo('smithy', 90) },
        { id: 'well', x: 820, label: 'Осмотреть', action: (S) => S.say([N('Старый колодец. Вода холодная и чистая, а на дне поблёскивают монетки — на счастье.')]) }
      ],
      triggers: [{ id: 'brod_intro', at: 0, run: (S) => S.scenes.brodIntro() }]
    },
    tavern: {
      name: 'Таверна «Сытый гусь»', region: 'brod', chapter: 2, theme: 'interior', width: 620, interior: true,
      opts: { modules: ['window', 'storage', 'window', 'shelf'] },
      exits: { left: { to: 'brod', x: 1010 }, right: { blocked: 'Это кухня Огги. Туда лучше не соваться.' } },
      npcs: [{ id: 'oggi', x: 380, facing: -1 }],
      objects: [{ id: 'door_out', x: 40, art: 'door', label: 'Выйти', door: true, action: (S) => S.goTo('brod', 1010) }]
    },
    smithy: {
      name: 'Кузница Торвальда', region: 'brod', chapter: 2, theme: 'interior', width: 560, interior: true,
      opts: { modules: ['forge', 'frames', 'forge'] },
      exits: { left: { to: 'brod', x: 1390 }, right: { blocked: 'Дальше — только жар горна.' } },
      npcs: [{ id: 'torvald', x: 330, facing: -1 }],
      objects: [{ id: 'door_out', x: 40, art: 'door', label: 'Выйти', door: true, action: (S) => S.goTo('brod', 1390) }]
    },
    mill: {
      name: 'Мельница у брода', region: 'brod', chapter: 2, theme: 'story_meadow', width: 1300,
      opts: { seed: 29, buildings: [{ kind: 'windmill', x: 900 }], props: [{ kind: 'fence', x: 700, len: 100 }, { kind: 'fence', x: 1150, len: 80 }, { kind: 'stone', x: 380 }] },
      exits: {
        left: { to: 'brod', x: 1640 },
        right: { to: 'crypt_road', x: 60, cond: (S) => S.chapter() >= 3, closed: 'Дорога на север, к Старому склепу. Мирра просила пока туда не ходить.' }
      },
      objects: [
        herb('herb_mill', 420),
        cache('cache_mill', 990, 'sack', 'За мешками с мукой — свёрток из платка. Внутри: деревянная лошадка без хвоста и записка «НЕ ТРОГАТЬ. ТИМ».')
      ],
      encounters: [{ id: 'mill_wolves', at: 520, cond: () => Q().isActive('s_mill'), foes: [['forest_wolf', 820], ['forest_wolf', 880], ['forest_wolf', 300]] }]
    }
  };

  return {
    PLAYABLE_CHAPTERS, CHAPTERS, REGIONS, ROADS, NPCS, MENTORS, KEEPSAKES, KEEPSAKE_ORDER, ENDINGS, QUESTS, QUEST_ORDER,
    FOES, PACK_LEADER, foe, DIALOGUES, LOCATIONS, H, N, R, say
  };
})();
