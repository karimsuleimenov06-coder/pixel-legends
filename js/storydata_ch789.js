// Story campaign, part 4 (2.1): chapter 7 «Собор», chapter 8 «Ледяная тайга», the finale «Источник» and the six endings.
window.PL = window.PL || {};

(function () {
  const SD = PL.StoryData, Q = () => PL.Quests;
  const H = SD.H, N = SD.N, R = SD.R, say = SD.say;
  const V = say('vale'), I = say('ilva'), U = say('ulf');
  const enemy = (id) => PL.ENEMY_DEFS.find(d => d.id === id);
  const boss = (id) => PL.BOSS_DEFS.find(d => d.id === id);

  function addChoice(lines, choice) {
    for (let i = lines.length - 1; i >= 0; i--) {
      const l = lines[i];
      if (l && l.choices) { l.choices.splice(Math.max(0, l.choices.length - 1), 0, choice); return lines; }
    }
    return lines;
  }
  function extend(id, fn) {
    const base = SD.DIALOGUES[id];
    SD.DIALOGUES[id] = function (S) { return fn(S, () => base(S)); };
  }

  Object.assign(SD.NPCS, {
    ulf: { name: 'Старый Ульф', nameDat: 'Ульфу', sprite: 'ulf', tagColor: '#ffe9a0' },
    saima: { name: 'Сайма', nameDat: 'Сайме', sprite: 'saima', tagColor: '#ffe9a0' }
  });

  // Vale as the final boss: the same tall cartographer, drawn twice as large like every boss.
  PL.SPRITE_SPECS.vale_boss = Object.assign({}, PL.SPRITE_SPECS.vale, { pixelScale: 2 });

  Object.assign(SD.BOSSES, {
    fallen_paladin: { def: Object.assign({}, boss('fallen_paladin')), mult: { hp: 0.74, dmg: 0.8 } },
    ancient_bear: { def: Object.assign({}, boss('ancient_bear')), mult: { hp: 0.72, dmg: 0.8 } },
    vale_boss: {
      def: {
        id: 'vale_boss', name: 'Эдгар Вэйл', hp: 1700, dmg: 16, def: 10, spd: 96, xp: 800, projColor: '#6ad9ff', fxColor: '#6ad9ff',
        summonPool: [enemy('dark_acolyte'), enemy('demon_eye')],
        phases: [
          { hpFrac: 1.0, spdMult: 1, dmgMult: 1, attacks: ['meleeSwing', 'projectileBarrage'] },
          { hpFrac: 0.6, spdMult: 1.1, dmgMult: 1.1, attacks: ['meleeSwing', 'projectileBarrage', 'groundSpikes', 'summonAdds'] },
          { hpFrac: 0.3, spdMult: 1.2, dmgMult: 1.2, attacks: ['projectileBarrage', 'groundSpikes', 'beamJudgment', 'dashCharge'] }
        ]
      },
      mult: { hp: 0.76, dmg: 0.82 }
    }
  });

  Object.assign(SD.DIARY, {
    p4: {
      title: 'Страница четвёртая',
      text: ['«Собор помнит, как жрецы запечатали Разлом. Печать держится на одном: на тех, кто готов остаться.',
        'Я не готов. Я никогда не был готов.',
        'Иногда я думаю: если бы кто-нибудь прочёл эти страницы и понял меня — может, я нашёл бы другой путь. Не сломать дверь, а открыть её».']
    },
    p5: {
      title: 'Страница пятая',
      text: ['«Охотники пустили меня к костру и ни о чём не спросили. Старик Ульф поделился мясом и сказал: "Мороз всех ровняет".',
        'Тридцать лет я считал этот мир клеткой. А он всё это время был чьим-то домом.',
        'Лиззи сейчас тридцать семь. Узнает ли она меня? Узнаю ли я себя?»']
    }
  });

  // ---------------- quests ----------------
  Object.assign(SD.QUESTS, {
    m_cathedral: {
      title: 'Собор', type: 'main', chapter: 7, giver: 'mirra',
      desc: 'Даника видела людей в синих плащах у старого Собора на востоке. Если Вэйл к чему-то готовится, то там. Дорога — по карте.',
      objectives: [
        { id: 'reach', kind: 'flag', target: 'reached_cathedral', text: 'Добраться до Собора' },
        { id: 'plan', kind: 'flag', target: 'vale_plan_heard', text: 'Найти Вэйла' },
        { id: 'paladin', kind: 'flag', target: 'boss_fallen_paladin', text: 'Победить стража алтаря' }
      ],
      rewards: { xp: 520, statPoints: 2 },
      onComplete() {
        const d = PL.StorySave.data;
        d.chapter = Math.max(d.chapter, 8);
        if (!d.regions.includes('taiga')) d.regions.push('taiga');
        PL.StorySave.persist();
        Q().start('m_taiga');
      }
    },
    m_taiga: {
      title: 'Ледяная тайга', type: 'main', chapter: 8, giver: 'ilva',
      desc: 'К Источнику ведёт только один путь — через перевал в Ледяной тайге. Вэйл ушёл туда. Охотники в тайге знают дорогу.',
      objectives: [
        { id: 'reach', kind: 'flag', target: 'reached_taiga', text: 'Добраться до лагеря охотников' },
        { id: 'ulf', kind: 'talk', target: 'ulf', text: 'Расспросить старого Ульфа о перевале' },
        { id: 'bear', kind: 'flag', target: 'boss_ancient_bear', text: 'Пройти перевал' }
      ],
      rewards: { xp: 600, skillPoints: 1 },
      onComplete() {
        const d = PL.StorySave.data;
        d.chapter = Math.max(d.chapter, 9);
        if (!d.regions.includes('source')) d.regions.push('source');
        PL.StorySave.persist();
        Q().start('m_source');
      }
    },
    m_source: {
      title: 'Источник', type: 'main', chapter: 9, giver: 'ulf',
      desc: 'За перевалом — Источник и Разлом над ним. Там Вэйл. Там всё и решится.',
      objectives: [
        { id: 'reach', kind: 'flag', target: 'reached_source', text: 'Дойти до Источника' },
        { id: 'vale', kind: 'flag', target: 'vale_defeated', text: 'Остановить Вэйла' },
        { id: 'choice', kind: 'flag', target: 'ending_chosen', text: 'Решить, что делать с Разломом' }
      ],
      rewards: { xp: 800 }
    },
    s_home: {
      title: 'Дом у колодца', type: 'side', giver: 'mirra', turnIn: 'mirra',
      desc: 'В деревне пустует дом у колодца. Мирра хочет его подлатать — для того, кому нужен дом. Гвозди у Торвальда.',
      objectives: [{ id: 'nails', kind: 'talk', target: 'torvald', text: 'Забрать гвозди у Торвальда' }],
      rewards: { xp: 200, keepsake: 'brod_key' }
    },
    s_bells: {
      title: 'Колокола Собора', type: 'side', giver: null,
      desc: 'Старый звонарь Собора оставил записку: если зазвонят три колокола, тени уйдут из Собора.',
      objectives: [{ id: 'bells', kind: 'item', target: 'bell', count: 3, text: 'Ударить в колокола Собора' }],
      rewards: { xp: 260, statPoints: 2 }
    },
    s_hunters: {
      title: 'Пропавшая охотница', type: 'side', giver: 'ulf', turnIn: 'ulf',
      desc: 'Охотница Сайма ушла проверять ловушки и не вернулась. Старый Ульф боится, что её задрал медведь.',
      objectives: [{ id: 'saima', kind: 'talk', target: 'saima', text: 'Найти Сайму в заснеженном лесу' }],
      rewards: { xp: 300, statPoints: 2 }
    }
  });
  const order = SD.QUEST_ORDER;
  order.splice(order.indexOf('m_cathedral') + 1, 0, 'm_taiga', 'm_source');
  order.push('s_home', 's_bells', 's_hunters');
  // the villagers whose side quests count for «Тропа Рика»
  SD.VILLAGE_SIDE = ['s_herbs', 's_mill', 's_parcel', 's_caches', 's_legends', 's_comrade', 's_ore', 's_hawk', 's_pepper', 's_stars', 's_home'];
  SD.RIK_MEETINGS = ['glade', 'road', 'mines', 'sky', 'taiga', 'source'];

  // ---------------- villagers ----------------
  extend('mirra', (S, base) => {
    const m = say('mirra');
    if (Q().readyToTurnIn('s_home')) return [
      m('Гвозди принёс? Хорошо. Крышу я уже залатала — с Брамом. Он, оказывается, умеет не только ломать камень.'),
      m('Держи ключ. Дом у колодца. Это твой дом — пока сам не решишь иначе.'),
      H('Мой?'),
      m('Твой. Не спорь со старухой. И не смотри так — у меня от этого глаза чешутся.'),
      { effect: () => Q().complete('s_home') }
    ];
    return addChoice(base(), { text: 'Чем помочь деревне?', once: true, cond: () => S.chapter() >= 7 && !Q().known('s_home'), next: [m('Дом у колодца пустует с тех пор, как ушла старая Агна. Крыша течёт, дверь не закрывается.'), m('Хочу его подлатать. Для того, кому нужен дом. Сходи к Торвальду за гвоздями, а остальное я сама.'), { effect: () => Q().start('s_home') }] });
  });
  extend('torvald', (S, base) => {
    const t = say('torvald');
    if (Q().isActive('s_home') && !S.flag('nails_given')) return [
      { effect: () => S.set('nails_given') },
      t('Гвозди для дома у колодца? Мирра уже сказала. Держи, вот мешок.'),
      t('...Хороший дом. Агна там пятьдесят лет прожила. Пусть и дальше в нём кто-нибудь живёт.')
    ];
    return base();
  });
  // Ilva goes ahead to the Cathedral to study its windows while chapter 7 lasts
  for (const n of SD.LOCATIONS.brod.npcs) if (n.id === 'ilva') n.cond = (S) => !(S.chapter() === 7 && !Q().isDone('m_cathedral'));
  function diaryChoice(S) {
    const pages = S.d.secrets.diaryPages.length;
    return [
      I('Всё закончилось? Ты в порядке?'),
      I(pages ? `Это... страницы дневника Вэйла? У тебя их ${pages}. Можно мне их прочесть?` : 'Вэйл обронил здесь листок из дневника. Если найдёшь его записи — можно мне прочесть?'),
      I('Если понять, как он думает, может, найдётся способ открыть Разлом, не разрушая Порубежье. Бережно. Как дверь, а не как рану.'),
      {
        who: 'ilva', text: 'Пожалуйста.',
        choices: [
          { text: 'Возьми. Пусть дневник будет у тебя.', effect: () => { S.d.decisions.diaryTo = 'ilva'; }, next: [I('Спасибо. Я перепишу всё до последней буквы. А то, что найдёшь дальше, — расскажи мне, ладно?')] },
          { text: 'Нет. Это слишком личное. Оставлю себе.', effect: () => { S.d.decisions.diaryTo = 'self'; }, next: [I('...Понимаю. Прости, я опять тараторю.')] }
        ]
      },
      { effect: () => { S.d.flags.diary_decided = 1; PL.StorySave.persist(); } },
      I('Вэйл ушёл к Источнику через Ледяную тайгу. Там живут охотники — они знают дорогу через перевал.')
    ];
  }
  extend('ilva', (S, base) => {
    if (S.locId === 'cathedral_altar' && !S.flag('diary_decided')) return diaryChoice(S);
    if (S.locId === 'cathedral_nave') return [I(S.flag('boss_fallen_paladin') ? 'Я ещё немного почитаю здесь. А ты иди. Тебе к перевалу, в тайгу.' : 'Витражи здесь рассказывают историю печати. Я перерисовываю всё, что успеваю. Будь осторожен у алтаря.')];
    return base();
  });

  extend('oggi', (S, base) => {
    const lines = base();
    if (S.chapter() >= 7) addChoice(lines, { text: 'Что говорят про Собор?', once: true, next: [say('oggi')('Говорят, там по ночам поют. А петь там некому уже лет сто. Брр.'), say('oggi')('Возьми в дорогу пирожков. С капустой. Против привидений капуста — первое дело. Наверное.')] });
    return lines;
  });

  // ---------------- dialogues of the taiga ----------------
  SD.DIALOGUES.ulf = function (S) {
    const lines = [];
    if (Q().readyToTurnIn('s_hunters')) return [
      U('Сайма вернулась. Хромает, ругается — значит, жива. Спасибо тебе.'),
      U('Вот, держи. Медвежий жир для рук и пару советов, как бить сверху. Пригодится на перевале.'),
      { effect: () => Q().complete('s_hunters') }
    ];
    if (!S.flag('met_ulf')) {
      lines.push({ effect: () => S.set('met_ulf') },
        U('Садись к огню. Мороз всех ровняет — и королей, и бродяг.'),
        U('Ульф я. Охочусь в этих лесах дольше, чем ты живёшь.'),
        H('Здесь проходил человек в синем плаще?'),
        U('Проходил. Вежливый. Ел мало, писал много. Ушёл к перевалу три дня назад.'),
        U('Только перевал сейчас закрыт. Там хозяйничает Старик — белый медведь. Огромный, старый. Он никого не пускает.'),
        U('Твоего синего, видно, пропустил. Звери иногда чуют, кого лучше не трогать.'));
    }
    lines.push({
      who: 'ulf', text: 'Что ещё скажешь?', repeat: true, again: 'Ещё?',
      choices: [
        { text: 'Вам нужна помощь?', once: true, cond: () => !Q().known('s_hunters'), next: [U('Нужна. Сайма, наша следопытка, ушла проверять ловушки и не вернулась. Второй день уже.'), U('Если медведь её... Нет. Найди её. Лес к востоку от лагеря.'), { effect: () => Q().start('s_hunters') }] },
        { text: 'Как пройти к перевалу?', once: true, next: [U('Через лес на восток, потом вверх. Медведь будет ждать у самого перевала. Он не злой. Он просто стережёт своё.')] },
        { text: 'Мне пора.', end: true }
      ]
    });
    return lines;
  };
  SD.DIALOGUES.saima = function (S) {
    const s = say('saima');
    if (S.flag('saima_found')) return [s(S.locId === 'taiga_camp' ? 'Нога заживёт. А вот гордость — вряд ли. Попала в собственную ловушку, представляешь?' : 'Иди-иди, я сама доковыляю.')];
    return [
      { effect: () => { S.d.flags.saima_found = 1; PL.StorySave.persist(); } },
      s('Стой! Не подходи к сугробу слева — там капкан. Мой. Я в него и угодила.'),
      s('Сайма. Следопытка. Ульф, небось, уже меня похоронил.'),
      N('Ты помогаешь разжать капкан. Сайма встаёт, морщась от боли.'),
      s('Спасибо. Я дойду до лагеря сама. А ты будь осторожен у перевала — Старик в этом году злой.')
    ];
  };
  function valeDefeatLines(S) {
    const d = S.d;
    return [
      N('Латунный прибор трескается. Нити света гаснут одна за другой. Вэйл опускается на колени.'),
      V('Вот и всё. Тридцать лет — и всё.'),
      R('Эдгар.'),
      N('Рик выходит из-за камней. Вэйл поднимает голову — и впервые за всё время у него дрожит голос.'),
      V('Рик? Ты... вырос.'),
      R('А ты постарел. И очки у тебя всё такие же дурацкие.'),
      {
        who: 'narrator', text: 'Вэйл побеждён. Что ты сделаешь?',
        choices: [
          { text: 'Пощадить его. Хватит потерь.', effect: () => { d.decisions.spareVale = 1; }, next: [V('Пощадить? После всего?'), H('После всего. Ты тоже просто хотел домой.'), N('Вэйл закрывает лицо руками. Рик кладёт ладонь ему на плечо.')] },
          { text: 'Пусть Разлом решит его судьбу.', effect: () => { d.decisions.spareVale = 0; }, next: [N('Вэйл медленно поднимается и шагает назад — в лиловый свет Разлома.'), V('Справедливо. Передайте Лиззи... нет. Некому передавать.'), N('Свет смыкается за ним. Рик долго смотрит туда, где он стоял.')] }
        ]
      },
      { effect: () => { d.flags.vale_defeated = 1; PL.StorySave.persist(); PL.Quests.checkAll(); } },
      N('Разлом над Источником пульсирует. Он ждёт решения. Твоего решения.')
    ];
  }
  SD.DIALOGUES.vale = function (S) {
    if (S.locId === 'source_rift' && S.flag('boss_vale_boss') && !S.flag('vale_defeated')) return valeDefeatLines(S);
    if (S.locId === 'source_rift') return [V(S.d.decisions.spareVale ? 'Я подожду. Решать вам. Теперь — вам.' : '...')];
    return [V('Нам не о чем больше говорить. Пока.')];
  };

  // ---------------- objects ----------------
  const bell = (id, x) => [
    { id, x, art: 'bell', label: 'Ударить', cond: (S) => !S.flag('rang_' + id), action: (S) => S.ringBell(id) },
    { id: id + '_done', x, art: 'bell', cond: (S) => S.flag('rang_' + id) }
  ];

  // ---------------- locations ----------------
  Object.assign(SD.LOCATIONS, {
    cathedral_square: {
      name: 'Площадь у Собора', region: 'cathedral', chapter: 7, theme: 'story_dusk', width: 1200,
      opts: { seed: 71, noBushes: true, buildings: [{ kind: 'cathedral', x: 900 }], props: [{ kind: 'ruin', x: 200 }, { kind: 'grave', x: 380 }, { kind: 'grave', x: 430 }, { kind: 'deadtree', x: 560 }, { kind: 'ruin', x: 1140 }, { kind: 'fence', x: 680, len: 60 }] },
      exits: { left: { blocked: 'Дорога назад — через карту.' }, right: { blocked: 'За Собором — обрыв к морю.' } },
      objects: [{ id: 'door_cathedral', x: 900, label: 'Войти', door: true, action: (S) => S.goTo('cathedral_nave', 80) }],
      encounters: [{ id: 'square_a', at: 500, title: 'Слуги Вэйла!', mult: { hp: 1.1, dmg: 1 }, foes: [['dark_acolyte', 780], ['skeleton_warrior', 840], ['dark_acolyte', 880], ['skeleton_warrior', 240]] }],
      triggers: [{ id: 'cathedral_arrive', at: 0, run: (S) => S.scenes.cathedralArrive() }]
    },
    cathedral_nave: {
      name: 'Неф Собора', region: 'cathedral', chapter: 7, theme: 'cathedral', width: 1500, interior: true,
      exits: { left: { to: 'cathedral_square', x: 900 }, right: { to: 'cathedral_altar', x: 70 } },
      npcs: [{ id: 'ilva', x: 330, facing: 1, cond: (S) => S.chapter() === 7 || !Q().isDone('m_cathedral') }],
      objects: [
        { id: 'door_out', x: 40, art: 'door', label: 'Выйти', door: true, action: (S) => S.goTo('cathedral_square', 900) },
        { id: 'bell_note', x: 520, art: 'page', label: 'Прочесть', glint: true, glintDy: 4, cond: () => !Q().known('s_bells'), action: (S) => S.scenes.bellNote() },
        ...bell('bell1', 640), ...bell('bell2', 1180)
      ],
      encounters: [
        { id: 'nave_a', at: 760, title: 'Тени Собора!', mult: { hp: 1.1, dmg: 1 }, foes: [['skeleton_mage', 1050], ['skeleton_warrior', 1100], ['mummy', 1160], ['dark_acolyte', 500]] }
      ],
      triggers: [{ id: 'nave_ilva', at: 220, run: (S) => S.scenes.naveIlva() }]
    },
    cathedral_altar: {
      name: 'Алтарь Собора', region: 'cathedral', chapter: 7, theme: 'cathedral', width: 1100, interior: true,
      exits: { left: { to: 'cathedral_nave', x: 1430 }, right: { blocked: 'Алтарная стена. Витраж с семью звёздами.' } },
      npcs: [
        { id: 'vale', x: 760, facing: -1, cond: (S) => !S.flag('vale_plan_heard') },
        { id: 'ilva', x: 520, facing: 1, cond: (S) => S.flag('boss_fallen_paladin') && !S.flag('diary_decided') }
      ],
      objects: [
        ...bell('bell3', 180),
        { id: 'vale_page_4', x: 900, art: 'page', label: 'Поднять', glint: true, glintDy: 4, cond: (S) => S.flag('boss_fallen_paladin') && !PL.StorySave.data.secrets.diaryPages.includes('p4'), action: (S) => S.readDiary('p4') }
      ],
      encounters: [{ id: 'altar_paladin', at: 320, boss: 'fallen_paladin', bossX: 820, scene: 'valePlan', after: 'paladinAfter' }]
    },
    taiga_camp: {
      name: 'Лагерь охотников', region: 'taiga', chapter: 8, theme: 'taiga', width: 1100,
      exits: { left: { blocked: 'Назад — через карту.' }, right: { to: 'taiga_forest', x: 60 } },
      npcs: [
        { id: 'ulf', x: 140, facing: 1 },
        { id: 'saima', x: 230, facing: -1, cond: (S) => S.flag('saima_found') },
        { id: 'rik', x: 620, facing: -1, cond: (S) => !S.flag('rik_taiga_done') }
      ],
      objects: [{ id: 'camp_fire', x: 70, label: 'Отдохнуть', action: (S) => S.rest('У охотничьего костра тепло и пахнет дымом.') }],
      triggers: [{ id: 'taiga_arrive', at: 0, run: (S) => S.scenes.taigaArrive() }, { id: 'taiga_rik', at: 480, run: (S) => S.scenes.rikTaiga() }]
    },
    taiga_forest: {
      name: 'Заснеженный лес', region: 'taiga', chapter: 8, theme: 'taiga', width: 1500,
      exits: { left: { to: 'taiga_camp', x: 1040 }, right: { to: 'taiga_pass', x: 60, cond: (S) => S.flag('met_ulf'), closed: 'Дорогу к перевалу знает старый Ульф. Сначала поговори с ним в лагере.' } },
      npcs: [{ id: 'saima', x: 1180, facing: -1, cond: (S) => Q().isActive('s_hunters') && !S.flag('saima_found') }],
      objects: [
        { id: 'vale_page_5', x: 700, art: 'page', label: 'Поднять', glint: true, glintDy: 4, cond: () => !PL.StorySave.data.secrets.diaryPages.includes('p5'), action: (S) => S.readDiary('p5') }
      ],
      encounters: [
        { id: 'forest_a', at: 380, title: 'Волки!', mult: { hp: 1.6, dmg: 1.3 }, foes: [['forest_wolf', 640], ['forest_wolf', 700], ['forest_wolf', 760], ['forest_wolf', 160]] },
        { id: 'forest_b', at: 950, title: 'Волки!', mult: { hp: 1.6, dmg: 1.3 }, foes: [['forest_wolf', 1250], ['forest_wolf', 1300], ['forest_wolf', 700]] }
      ]
    },
    taiga_pass: {
      name: 'Перевал', region: 'taiga', chapter: 8, theme: 'taiga', width: 1100,
      exits: { left: { to: 'taiga_forest', x: 1440 }, right: { to: 'source_path', x: 60, cond: (S) => S.flag('boss_ancient_bear'), closed: 'Перевал перегорожен. Сначала нужно пройти мимо Старика.' } },
      encounters: [{ id: 'pass_bear', at: 300, boss: 'ancient_bear', bossX: 820, scene: 'bearIntro', after: 'bearAfter' }]
    },
    source_path: {
      name: 'Путь к Источнику', region: 'source', chapter: 9, theme: 'story_void', width: 1300,
      opts: { seed: 91, noBushes: true, props: [{ kind: 'voidcrystal', x: 200 }, { kind: 'ruin', x: 420 }, { kind: 'voidcrystal', x: 640 }, { kind: 'voidcrystal', x: 680 }, { kind: 'ruin', x: 960 }, { kind: 'voidcrystal', x: 1200 }] },
      exits: { left: { blocked: 'Назад — через карту.' }, right: { to: 'source_rift', x: 70 } },
      npcs: [{ id: 'rik', x: 520, facing: -1, cond: (S) => !S.flag('rik_source_done') }],
      encounters: [{ id: 'source_a', at: 800, title: 'Тени Разлома!', mult: { hp: 1.3, dmg: 1.15 }, foes: [['shadow_wolf', 1080], ['dark_acolyte', 1140], ['demon_eye', 1180], ['shadow_wolf', 560], ['dark_imp', 1220]] }],
      triggers: [{ id: 'source_arrive', at: 0, run: (S) => S.scenes.sourceArrive() }, { id: 'source_rik', at: 400, run: (S) => S.scenes.rikSource() }]
    },
    source_rift: {
      name: 'Источник', region: 'source', chapter: 9, theme: 'story_void', width: 1000,
      opts: { seed: 97, noBushes: true, props: [{ kind: 'voidcrystal', x: 150 }, { kind: 'ruin', x: 300 }, { kind: 'voidcrystal', x: 880 }, { kind: 'ruin', x: 940 }] },
      exits: { left: { to: 'source_path', x: 1240 }, right: { blocked: 'Дальше — только Разлом.' } },
      npcs: [
        { id: 'vale', x: 760, facing: -1, cond: (S) => !S.flag('vale_defeated') || S.d.decisions.spareVale },
        { id: 'rik', x: 420, facing: 1, cond: (S) => S.flag('boss_vale_boss') }
      ],
      objects: [{ id: 'rift', x: 620, art: 'riftgate', label: 'Подойти к Разлому', glow: true, glowY: 40, glowR: 110, glowColor: '#c070ff', cond: (S) => S.flag('vale_defeated'), action: (S) => S.scenes.riftChoice() }],
      encounters: [{ id: 'rift_vale', at: 300, boss: 'vale_boss', bossX: 760, yieldAt: 0.05, hideNpc: 'vale', scene: 'valeFinal', after: 'valeDefeated' }]
    }
  });

  // ---------------- endings ----------------
  function endingConditions(S) {
    const d = S.d;
    const done = (id) => Q().isDone(id);
    const allPages = d.secrets.diaryPages.length >= 5;
    const twoWanderers = allPages && d.decisions.diaryTo === 'ilva' && !!d.decisions.spareVale && !!d.decisions.understandVale;
    const rikPath = SD.VILLAGE_SIDE.every(done) && d.secrets.caches.length >= 5 && SD.RIK_MEETINGS.every(m => d.secrets.rikAsked.includes(m));
    const others = Object.keys(SD.QUESTS).filter(id => id !== 'm_source');
    const farewell = others.length === 23 && others.every(done);
    return { twoWanderers, rikPath, farewell };
  }
  SD.endingConditions = endingConditions;

  const M = say('mirra'), T = say('tim');
  SD.ENDING_TEXT = {
    road_home: [
      N('Ты делаешь шаг в Разлом — и мир вокруг гаснет, как свеча.'),
      N('...Лесная дорога. Мокрый асфальт, гроза ушла на восток. Вдалеке светятся окна родного дома.'),
      N('Разлом за спиной затягивается. Порубежье остаётся там, за туманом, — целое и спасённое.'),
      N('Иногда, в туманные вечера, кажется, что пахнет супом Огги. Наверное, просто кажется.')
    ],
    brod_home: [
      N('Ты отворачиваешься от Разлома. Трещина в небе тускнеет и медленно затягивается.'),
      N('Через неделю в Тихом Броду праздник. Огги варит суп с небесным перцем, Тим водит всех смотреть свои клады, Торвальд почти улыбается.'),
      N('Мирра молча ставит на стол лишнюю тарелку. Твою.'),
      N('Дом — это не дорога. Дом — это люди. Теперь ты это знаешь.')
    ],
    rift_keeper: [
      N('Ты кладёшь ладони на края трещины. Сила Источника проходит сквозь тебя, как ток.'),
      N('Разлом закрывается. Но печать кто-то должен держать — так делали жрецы Собора сотни лет назад.'),
      N('Ты остаёшься у Источника. Время здесь течёт иначе: годы проходят, как дни.'),
      N('К тебе приходят гости: Илва с новыми книгами, Даника с соколом, Рик — просто так. А пришлых из-за тумана больше нет. Никто больше не потеряется в грозу.')
    ],
    two_wanderers: [
      N('Илва была права: Разлом можно открыть бережно — как дверь, а не как рану. Ровно на двоих.'),
      N('Вы с Вэйлом шагаете в свет вместе. Он сжимает в руке старый детский рисунок.'),
      N('...Город. Утро. Вэйл долго стоит у двери с табличкой «Э. Вэйл», не решаясь позвонить.'),
      N('Дверь открывает женщина лет сорока. Смотрит на него — и роняет ключи.'),
      N('«Папа?»'),
      N('Ты уходишь тихо, чтобы не мешать. Тебя тоже ждут дома. А Порубежье живёт дальше — со своим туманом и своими сказками.')
    ],
    rik_path: [
      N('Разлом медленно затягивается. Рик стоит рядом, засунув руки в карманы.'),
      R('Ну что. Куда теперь?'),
      N('Вы уходите вдвоём — по дорогам Порубежья, от деревни к деревне. Встречаете тех, кто приходит из-за тумана, и усаживаете их у костра.'),
      N('Чтобы никто больше не остался один на тридцать лет.'),
      N('Рик так и не научился держать язык за зубами. А ты так и не научился на него обижаться.')
    ],
    farewell: [
      N('У Разлома собрались все: Мирра, Торвальд, Илва, Даника с соколом, Огги с котелком, Тим, Брам с шахтёрами, Рик.'),
      M('Иди. Дома тебя ждут. Только не забывай нас.'),
      T('А ты вернёшься? Ну хоть когда-нибудь?'),
      N('...Лесная дорога. Гроза ушла. Ты сидишь за столом в своём старом доме, а перед тобой лежат десять вещей: компас, коготь, мешочек трав, ложка, перо, шарик, камень, значок, линза и ключ.'),
      N('Ты открываешь чистую тетрадь и пишешь на первой странице: «Порубежье. Земля за туманом».'),
      N('А компас Рика на краю стола вдруг вздрагивает — и стрелка медленно поворачивается в сторону леса.')
    ]
  };

  // ---------------- scenes ----------------
  Object.assign(SD.SCENES, {
    async cathedralArrive(S) {
      S.d.flags.reached_cathedral = 1; PL.StorySave.persist(); PL.Quests.checkAll();
      await S.say([N('Старый Собор стоит на краю обрыва. Витраж-роза над входом светится изнутри, хотя внутри давно никто не зажигал свечей.'), H('Люди в синих плащах. Значит, Вэйл здесь.')]);
    },
    async naveIlva(S) {
      await S.say([
        I('{hero}! Я знала, что ты придёшь. Я пришла раньше — посмотреть витражи. Только посмотреть! Честно.'),
        I('Смотри: здесь вся история. Жрецы запечатали Разлом силой Источника. А печать держат те, кто готов остаться в Порубежье.'),
        I('Вэйл у алтаря. Я видела его. Он... он даже извинился, что потревожил меня.'),
        H('Жди здесь. И не высовывайся.')
      ]);
    },
    async bellNote(S) {
      await S.say([N('Записка звонаря, приколотая к колонне: «Если тени войдут в Собор — ударьте в три колокола. Два в нефе, один у алтаря. Тени не любят звона».')]);
      PL.Quests.start('s_bells');
    },
    async valePlan(S) {
      S.d.flags.vale_plan_heard = 1; PL.StorySave.persist();
      await S.say([
        N('У алтаря, под витражом с семью звёздами, стоит Вэйл. Он не оборачивается.'),
        V('Красиво, правда? Жрецы верили, что Источник — сердце этого мира. Они были правы.'),
        V('Позвольте, я объясню. Вы заслужили объяснение.'),
        V('Источник держит Разлом закрытым. Я вскрою Сердце Источника — и дверь откроется. Для всех, кто когда-либо пришёл из-за тумана.'),
        H('А Порубежье?'),
        V('...Исчезнет. Как сон, от которого просыпаешься. Разве этот мир — не сон, от которого мы с вами пытаемся проснуться?'),
        H('Здесь живут люди. Мирра, Тим, Огги. Это не сон.'),
        V('Для них — нет. Для меня — да. Тридцать лет сна.'),
        V('Я ухожу к Источнику. Через тайгу. Не идите за мной. А если пойдёте — этот рыцарь проверит, достаточно ли вы упрямы.')
      ]);
      const vale = S.npc('vale');
      if (vale) await vale.walkTo(PL.World.width + 40, 140);
      PL.Audio.sfx.bossRoar(); PL.World.camera.shake(10, 0.6);
      await S.say([N('С постамента у алтаря поднимается рыцарь в почерневших доспехах. Его меч горит холодным светом.')]);
    },
    async paladinAfter(S) {
      await S.say([N('Падший Паладин рассыпается пеплом. В тишине Собора слышно, как где-то капает вода.')]);
      PL.Quests.checkAll();
      await S.wait(0.3);
      const ilva = S.npc('ilva');
      if (ilva) await ilva.walkTo(S.game.player.x - 40, 90);
      await S.say(diaryChoice(S));
      PL.Quests.complete('m_cathedral');
      if (ilva) await ilva.walkTo(-40, 90);
    },
    async taigaArrive(S) {
      S.d.flags.reached_taiga = 1; PL.StorySave.persist(); PL.Quests.checkAll();
      await S.say([N('Мороз такой, что воздух звенит. Между елями — дым охотничьего костра и запах жареного мяса.'), H('Здесь нет магии. Только снег, ели и люди, которые умеют выживать.')]);
    },
    async rikTaiga(S) {
      const ask = () => { if (!S.d.secrets.rikAsked.includes('taiga')) S.d.secrets.rikAsked.push('taiga'); PL.StorySave.persist(); };
      await S.say([
        R('Брр! Кто придумал зиму? Найду — поговорю с ним серьёзно.'),
        R('Ульф пустил меня к огню. Хороший старик. Молчит — и это лучшее, что можно сказать о собеседнике.'),
        {
          who: 'rik', text: 'Ты смотришь так, будто всё знаешь.',
          choices: [
            { text: 'Рик, ты ведь знал Вэйла. Расскажи.', effect: ask, next: [R('...Знал. Он был мне вместо отца. Учил читать карты, считать звёзды. Подарил компас.'), R('А я однажды сказал ему, что он так долго смотрит на звёзды, что перестал видеть меня. Он выгнал меня.'), R('И я ушёл. Двадцать лет ходил по дорогам и ни разу не вернулся. Даже когда понял, что он был одинок не меньше меня.'), N('Рик смотрит в огонь и долго молчит.')] },
            { text: 'Пойдёшь со мной до перевала?', next: [R('До перевала — нет. Старик меня не любит. А вот до Источника... Я догоню. Обещаю.')] }
          ]
        },
        R('Иди. Я догоню. Я всегда догоняю.')
      ]);
      S.d.flags.rik_taiga_done = 1; PL.StorySave.persist();
      const rik = S.npc('rik');
      if (rik) await rik.walkTo(-40, 70);
    },
    async bearIntro(S) {
      PL.Audio.sfx.bossRoar(); PL.World.camera.shake(12, 0.8);
      await S.wait(0.4);
      await S.say([N('Снег на перевале вздрагивает. Из-за елей выходит белый медведь — огромный, как сарай, с седой мордой.'), N('Он не рычит. Он просто встаёт на пути — как стоял здесь много лет.'), H('Прости, Старик. Мне нужно пройти.')]);
    },
    async bearAfter(S) {
      await S.say([N('Древний медведь падает в снег. Метель стихает, и за елями открывается тропа — вниз, к лиловому свечению Источника.')]);
      PL.Quests.checkAll();
    },
    async sourceArrive(S) {
      S.d.flags.reached_source = 1; PL.StorySave.persist(); PL.Quests.checkAll();
      await S.say([N('За перевалом нет ни снега, ни неба — только лиловый свет. Посреди долины бьёт Источник, а над ним, во всё небо, раскрывается Разлом.'), H('Вот оно. Сердце Порубежья.')]);
    },
    async rikSource(S) {
      const ask = () => { if (!S.d.secrets.rikAsked.includes('source')) S.d.secrets.rikAsked.push('source'); PL.StorySave.persist(); };
      await S.say([
        R('Говорил же — догоню.'),
        {
          who: 'rik', text: 'Спрашивай, пока я смелый.',
          choices: [
            { text: 'Почему ты всё это время шёл рядом со мной?', effect: ask, next: [R('Потому что однажды я не пошёл рядом с ним.'), R('После обсерватории я стал ходить по дорогам и встречать пришлых. Сажать их у костра. Шутить, пока они не перестанут дрожать.'), R('Чтобы никто больше не остался один, как Эдгар. Тридцать лет один.'), R('Тебя я тоже встретил не случайно. Я просто... не успел встретить его.')] },
            { text: 'Пойдём вместе.', next: [R('Пойдём. Только сражаться будешь ты. Я — моральная поддержка.')] }
          ]
        }
      ]);
      S.d.flags.rik_source_done = 1; PL.StorySave.persist();
      const rik = S.npc('rik');
      if (rik) await rik.walkTo(-40, 70);
    },
    async valeFinal(S) {
      const d = S.d, und = () => { d.decisions.understandVale = 1; PL.StorySave.persist(); };
      await S.say([
        N('Вэйл стоит у самого Источника. В руках у него латунный прибор, от которого к Разлому тянутся светящиеся нити.'),
        V('Вы пришли. Я знал. Тридцать лет я ждал, что кто-нибудь придёт. Жаль, что не для того, чтобы помочь.'),
        {
          who: 'vale', text: 'Скажите что-нибудь. Пока я ещё слушаю.', repeat: true, again: 'Что-то ещё?',
          choices: [
            { text: 'Я тебя понимаю, Эдгар. Я тоже хочу домой.', once: true, effect: und, next: [N('Вэйл замирает. Нити света вздрагивают.'), V('...Спасибо. Тридцать лет никто этого не говорил.'), V('И всё же вы встанете у меня на пути. Я бы встал на вашем месте.')] },
            { text: 'Ты погубишь целый мир ради себя.', once: true, next: [V('Ради дочери. Ради семилетней девочки, которая ждёт папу с хлебом.'), V('...Хотя ей уже тридцать семь. Возможно, вы правы. Возможно, я тоже давно сплю.')] },
            { text: 'Илва прочла твой дневник. Есть другой путь.', once: true, cond: () => d.decisions.diaryTo === 'ilva' && d.secrets.diaryPages.length >= 5, next: [V('Она... прочла? Все страницы?'), V('«Не сломать дверь, а открыть её». Я сам это написал. И сам не поверил.'), V('Покажите мне, что вы правы. Победите меня — и я выслушаю.')] },
            { text: 'Хватит слов.', end: true }
          ]
        },
        V('Тогда — к делу. Простите меня заранее.')
      ]);
    },
    async valeDefeated(S) {
      // Vale yields (he is not shattered like other bosses): he stands where the fight ended
      S.refreshNpcs();
      const vale = S.npc('vale');
      if (vale) { vale.visible = true; if (S.valeYieldX) vale.x = S.valeYieldX; }
      await S.say(valeDefeatLines(S));
      S.refreshNpcs();
    },
    async riftChoice(S) {
      const c = endingConditions(S);
      const pick = (id) => () => { S.chosenEnding = id; };
      await S.say([
        N('Разлом шумит, как море. За ним — мокрый асфальт, гроза и свет в окнах. Перед ним — Порубежье.'),
        {
          who: 'narrator', text: 'Что ты выберешь?',
          choices: [
            { text: 'Вернуться домой.', effect: pick(c.farewell ? 'farewell' : 'road_home') },
            { text: 'Остаться. Тихий Брод — мой дом.', effect: pick('brod_home') },
            { text: 'Закрыть Разлом собой и стать его хранителем.', effect: pick('rift_keeper') },
            { text: 'Шагнуть в Разлом вместе с Вэйлом.', cond: () => c.twoWanderers, effect: pick('two_wanderers') },
            { text: 'Остаться с Риком — на дороге.', cond: () => c.rikPath, effect: pick('rik_path') },
            { text: 'Подождать. Мне нужно подумать.', effect: pick(null) }
          ]
        }
      ]);
      if (S.chosenEnding) await S.playEnding(S.chosenEnding);
    }
  });
})();
