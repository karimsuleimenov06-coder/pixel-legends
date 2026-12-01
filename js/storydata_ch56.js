// Story campaign, part 3 (2.1): chapter 5 «Руины Пустоты» and chapter 6 «Небесные руины».
// Vale's experiments and his Mechanical Guardian, the Shadow Queen, Vale's past in the old observatory, the Ancient Dragon.
window.PL = window.PL || {};

(function () {
  const SD = PL.StoryData, Q = () => PL.Quests;
  const H = SD.H, N = SD.N, R = SD.R, say = SD.say;
  const V = say('vale');
  const enemy = (id) => PL.ENEMY_DEFS.find(d => d.id === id);
  const boss = (id) => PL.BOSS_DEFS.find(d => d.id === id);

  // Adds an answer to an NPC's talk menu (the last line with choices), just before its "goodbye" choice.
  function addChoice(lines, choice) {
    for (let i = lines.length - 1; i >= 0; i--) {
      const l = lines[i];
      if (l && l.choices) { l.choices.splice(Math.max(0, l.choices.length - 1), 0, choice); return lines; }
    }
    return lines;
  }
  // Wraps a villager's dialogue: turn-ins first, then the usual talk with extra menu answers.
  function extend(id, fn) {
    const base = SD.DIALOGUES[id];
    SD.DIALOGUES[id] = function (S) { return fn(S, () => base(S)); };
  }

  // ---------------- bosses ----------------
  Object.assign(SD.BOSSES, {
    vale_guardian: {
      def: {
        id: 'vale_guardian', name: 'Механический страж Вэйла', hp: 950, dmg: 15, def: 12, spd: 62, xp: 320,
        projColor: '#6ad9ff', fxColor: '#6ad9ff',
        phases: [
          { hpFrac: 1.0, spdMult: 1, dmgMult: 1, attacks: ['meleeSwing', 'aoeSlam'] },
          { hpFrac: 0.5, spdMult: 1.2, dmgMult: 1.1, attacks: ['meleeSwing', 'aoeSlam', 'dashCharge', 'projectileBarrage'] }
        ]
      },
      mult: { hp: 0.8, dmg: 0.8 }
    },
    shadow_queen: { def: Object.assign({}, boss('shadow_queen')), mult: { hp: 0.78, dmg: 0.8 } },
    ancient_dragon: { def: Object.assign({}, boss('ancient_dragon')), mult: { hp: 0.74, dmg: 0.8 } }
  });

  // ---------------- Vale's diary, pages 2-3 ----------------
  Object.assign(SD.DIARY, {
    p2: {
      title: 'Страница вторая',
      text: ['«Теория подтверждается. Разлом — не рана. Это дверь, запертая снаружи. Если влить в неё достаточно силы Источника, она откроется.',
        'Порубежье этого, скорее всего, не переживёт. Туман уйдёт вместе с землёй, что он держит.',
        'Я стараюсь не думать об этом. Я стараюсь думать о Лиззи. Ей было семь, когда я ушёл за хлебом и не вернулся».']
    },
    p3: {
      title: 'Страница третья',
      text: ['«Здесь, в обсерватории, я был почти счастлив. Мальчишка из Брода, Рик, носил мне чай и задавал тысячу вопросов.',
        'Я научил его читать карты и подарил ему свой компас — тот, что пришёл со мной из дома.',
        'Однажды он сказал, что я так долго смотрю на звёзды, что перестал видеть людей рядом. Я выгнал его.',
        'Он был прав. Я до сих пор не могу ему этого простить».']
    }
  });

  // ---------------- main quests ----------------
  Object.assign(SD.QUESTS, {
    m_void: {
      title: 'Руины Пустоты', type: 'main', chapter: 5, giver: 'mirra', turnIn: 'ilva',
      desc: 'След Вэйла ведёт к Руинам Пустоты — к старому храму Источника, где Разлом ближе всего к поверхности. Дорога — по карте.',
      objectives: [
        { id: 'reach', kind: 'flag', target: 'reached_void', text: 'Добраться до Руин Пустоты' },
        { id: 'lab', kind: 'flag', target: 'found_lab', text: 'Узнать, чем занимается Вэйл' },
        { id: 'guardian', kind: 'flag', target: 'boss_vale_guardian', text: 'Пройти мимо стража лаборатории' },
        { id: 'queen', kind: 'flag', target: 'boss_shadow_queen', text: 'Остановить то, что Вэйл держит в сердце руин' }
      ],
      rewards: { xp: 380, statPoints: 2 },
      onComplete() {
        const d = PL.StorySave.data;
        d.chapter = Math.max(d.chapter, 6);
        if (!d.regions.includes('sky')) d.regions.push('sky');
        PL.StorySave.persist();
        Q().start('m_sky');
      }
    },
    m_sky: {
      title: 'Небесные руины', type: 'main', chapter: 6, giver: 'ilva', turnIn: 'mirra',
      desc: 'Королева Теней сказала: «Небо помнит, кем он был». Высоко в горах стоит старая обсерватория звездочётов.',
      objectives: [
        { id: 'reach', kind: 'flag', target: 'reached_sky', text: 'Подняться к Небесным руинам' },
        { id: 'past', kind: 'flag', target: 'read_vale_past', text: 'Узнать, кем был Вэйл' },
        { id: 'dragon', kind: 'flag', target: 'boss_ancient_dragon', text: 'Пройти мимо стража вершины' }
      ],
      rewards: { xp: 460, skillPoints: 1 },
      onComplete() {
        const d = PL.StorySave.data;
        d.chapter = Math.max(d.chapter, 7);
        if (!d.regions.includes('cathedral')) d.regions.push('cathedral');
        PL.StorySave.persist();
        Q().start('m_cathedral');
      }
    },
    m_cathedral: {
      title: 'Собор', type: 'main', chapter: 7, giver: 'mirra',
      desc: 'Даника видела людей в синих плащах у старого Собора на востоке. Если Вэйл к чему-то готовится, то там.',
      objectives: [{ id: 'reach', kind: 'flag', target: 'reached_cathedral', text: 'Отправиться к Собору' }],
      rewards: { xp: 400 }
    },
    // ---------------- side quests of part 3 ----------------
    s_hawk: {
      title: 'Сокол Даники', type: 'side', giver: 'danika', turnIn: 'danika',
      desc: 'Сокол Даники по кличке Ветер улетел к горам и не вернулся. Даника думает, что он сел где-то у Небесных руин.',
      objectives: [{ id: 'hawk', kind: 'item', target: 'hawk', count: 1, consume: true, text: 'Найти сокола Ветра в горах' }],
      rewards: { xp: 180, statPoints: 2 }
    },
    s_pepper: {
      title: 'Небесный перец', type: 'side', giver: 'oggi', turnIn: 'oggi',
      desc: 'Огги мечтает о супе с небесным перцем — синими стручками, что растут только высоко в горах, у Небесных руин.',
      objectives: [{ id: 'pepper', kind: 'item', target: 'pepper', count: 3, consume: true, text: 'Собрать небесный перец' }],
      rewards: { xp: 170, statPoints: 1 }
    },
    s_stars: {
      title: 'Карта звёзд', type: 'side', giver: 'ilva', turnIn: 'ilva',
      desc: 'Илва просит перерисовать карту звёзд из старой обсерватории. По звёздам звездочёты находили Источник.',
      objectives: [{ id: 'map', kind: 'item', target: 'star_map', count: 1, consume: true, text: 'Перерисовать карту звёзд в обсерватории' }],
      rewards: { xp: 190, skillPoints: 1 }
    }
  });
  const order = SD.QUEST_ORDER;
  order.splice(order.indexOf('m_void') + 1, 0, 'm_sky', 'm_cathedral');
  order.push('s_hawk', 's_pepper', 's_stars');

  // ---------------- villagers: turn-ins and new requests ----------------
  extend('ilva', (S, base) => {
    const i = say('ilva');
    if (Q().readyToTurnIn('m_void')) return [
      i('Ты вернулся! Живой! Рассказывай... Нет, стой. Сначала сядь.'),
      H('Вэйл держал в руинах Королеву Теней. На цепях. Он вытягивал из неё силу Разлома.'),
      i('Сердце Источника... Вот что он ищет. Он хочет не закрыть Разлом, а распахнуть его — чтобы вернуться домой.'),
      i('Но если Разлом распахнётся, Порубежье просто... развеется. Как туман на солнце.'),
      H('Королева сказала: «Небо помнит, кем он был».'),
      i('Небо... Небесные руины! Там была обсерватория звездочётов. Если Вэйл когда-то жил здесь, то там.'),
      { effect: () => Q().complete('m_void') }
    ];
    if (Q().readyToTurnIn('s_stars')) return [
      i('Карта звёзд! Смотри: семь звёзд вокруг одной тёмной — как семь точек вокруг круга на камнях!'),
      i('Звездочёты рисовали Источник на небе. Спасибо. Это... это лучший подарок в моей жизни.'),
      { effect: () => Q().complete('s_stars') }
    ];
    return addChoice(base(), { text: 'Тебе что-нибудь нужно из гор?', once: true, cond: () => S.chapter() >= 5 && !Q().known('s_stars'), next: [i('Нужно! В Небесных руинах есть обсерватория. Там должна быть карта звёзд — звездочёты по ней искали Источник.'), i('Перерисуешь её для меня? Вот бумага. И уголь. И ещё бумага. На всякий случай.'), { effect: () => Q().start('s_stars') }] });
  });

  extend('danika', (S, base) => {
    const k = say('danika');
    if (Q().readyToTurnIn('s_hawk')) return [
      k('Ветер! Живой! Ах ты, глупая птица...'),
      N('Сокол перебирается Данике на плечо и деловито клюёт её за ухо.'),
      k('Я твоя должница. Держи — научу тебя паре охотничьих приёмов. Пригодятся.'),
      { effect: () => Q().complete('s_hawk') }
    ];
    return addChoice(base(), { text: 'Ты чем-то встревожена.', once: true, cond: () => S.chapter() >= 5 && !Q().known('s_hawk'), next: [k('Заметно, да? Мой сокол, Ветер. Улетел к горам три дня назад и не вернулся.'), k('Он не мог потеряться. Значит, что-то держит. Если будешь у Небесных руин — посмотри, ладно?'), { effect: () => Q().start('s_hawk') }] });
  });

  extend('oggi', (S, base) => {
    const o = say('oggi');
    if (Q().readyToTurnIn('s_pepper')) return [
      o('Небесный перец! Синий! Пахнет грозой! Да я сварю такой суп, что о нём сложат песни!'),
      o('Первая тарелка — тебе. Вторая — тоже тебе. Третья — Мирре, а то она опять скажет, что я транжира.'),
      { effect: () => Q().complete('s_pepper') }
    ];
    return addChoice(base(), { text: 'Говорят, ты ищешь пряности?', once: true, cond: () => S.chapter() >= 5 && !Q().known('s_pepper'), next: [o('Небесный перец! Синие стручки, растут только высоко в горах, у самых облаков.'), o('Принесёшь три штуки — сварю суп, после которого дракона голыми руками одолеешь. Ну, почти.'), { effect: () => Q().start('s_pepper') }] });
  });

  extend('mirra', (S, base) => {
    const m = say('mirra');
    if (Q().readyToTurnIn('m_sky')) return [
      m('Значит, Вэйл когда-то жил у звездочётов. И Рик был с ним. Рик... Вот же бродяга. Ни слова никому за все эти годы.'),
      H('Вэйл хочет вернуться домой. Ради этого он готов распахнуть Разлом.'),
      m('Домой... Знаешь, я его понимаю. Честно. Но не ценой чужих домов.'),
      m('Даника видела людей в синих плащах у старого Собора на востоке. Если Вэйл где-то и готовится, то там.'),
      m('Иди. Но сначала — выспись. Это опять не просьба.'),
      { effect: () => Q().complete('m_sky') }
    ];
    return base();
  });

  // Tim remembers his fifth hiding place once the hero has come back from the Void Ruins.
  extend('tim', (S, base) => {
    const lines = base();
    if (S.chapter() >= 5 && Q().isActive('s_caches') && !PL.StorySave.data.secrets.caches.includes('cache_brod')) {
      addChoice(lines, { text: 'А пятый тайник?', once: true, next: [say('tim')('Пятый! Я вспомнил! Он здесь, в деревне, — под камнем у колодца! Я его прятал, когда Мирра звала обедать.')] });
    }
    return lines;
  });

  // ---------------- objects ----------------
  const pepper = (id, x) => ({ id, x, art: 'pepper', label: 'Собрать', glint: true, cond: (S) => Q().isActive('s_pepper') && !S.flag('got_' + id), action: (S) => S.pickItem(id, 'pepper', 'Небесный перец') });

  // Tim's fifth cache: under a stone by the well in Tikhiy Brod
  SD.LOCATIONS.brod.objects.push({ id: 'cache_brod', x: 852, art: 'stone_small', label: 'Осмотреть', glint: true, glintDy: 6, cond: (S) => S.chapter() >= 5 && Q().isActive('s_caches') && !PL.StorySave.data.secrets.caches.includes('cache_brod'), action: (S) => S.findCache('cache_brod', 'Под плоским камнем у колодца — жестянка из-под леденцов. Внутри: перо, гладкий камушек и записка: «ПЯТЫЙ. САМЫЙ ГЛАВНЫЙ. ТИМ».') });

  // ---------------- locations ----------------
  Object.assign(SD.LOCATIONS, {
    void_edge: {
      name: 'Руины Пустоты', region: 'void', chapter: 5, theme: 'story_void', width: 1300,
      opts: { seed: 51, noBushes: true, props: [{ kind: 'ruin', x: 160 }, { kind: 'voidcrystal', x: 300 }, { kind: 'ruin', x: 520 }, { kind: 'ruin', x: 560 }, { kind: 'voidcrystal', x: 760 }, { kind: 'ruin', x: 980 }, { kind: 'voidcrystal', x: 1160 }, { kind: 'ruin', x: 1240 }] },
      exits: { left: { blocked: 'Дорога назад — через карту.' }, right: { to: 'void_lab', x: 70 } },
      encounters: [{ id: 'void_edge_a', at: 560, title: 'Тени!', mult: { hp: 1.05, dmg: 0.95 }, foes: [['shadow_wolf', 860], ['shadow_wolf', 920], ['dark_acolyte', 1000], ['shadow_wolf', 260]] }],
      triggers: [{ id: 'void_arrive', at: 0, run: (S) => S.scenes.voidArrive() }]
    },
    void_lab: {
      name: 'Лаборатория Вэйла', region: 'void', chapter: 5, theme: 'voidrealm', width: 1450, interior: true,
      opts: { modules: ['crystal', 'shelf', 'storage', 'crystal', 'shelf'] },
      exits: { left: { to: 'void_edge', x: 1240 }, right: { to: 'void_heart', x: 70 } },
      objects: [
        { id: 'cage1', x: 300, art: 'cage', label: 'Осмотреть', action: (S) => S.say([N('Клетка из латунных прутьев. Внутри — сгусток тени с горящими глазами. Он не нападает. Он просто смотрит.'), N('На табличке аккуратным почерком: «Образец № 14. Реагирует на свет Источника. Не кормить».')]) },
        { id: 'notes', x: 470, art: 'desk', label: 'Осмотреть', action: (S) => S.scenes.labNotes() },
        { id: 'vale_lens', x: 520, art: 'lens', label: 'Поднять', glint: true, glintDy: 3, cond: (S) => !PL.StorySave.data.items.keepsakes.includes('vale_lens'), action: (S) => S.scenes.lens() },
        { id: 'vale_page_2', x: 560, art: 'page', label: 'Поднять', glint: true, glintDy: 4, cond: (S) => S.flag('found_lab') && !PL.StorySave.data.secrets.diaryPages.includes('p2'), action: (S) => S.readDiary('p2') },
        { id: 'cage2', x: 760, art: 'cage', label: 'Осмотреть', action: (S) => S.say([N('Пустая клетка. Прутья выгнуты наружу. Что бы здесь ни сидело, оно выбралось само.')]) },
        { id: 'crystal_rec', x: 880, art: 'rec_crystal', label: 'Коснуться', glow: true, glowY: 16, glowR: 50, glowColor: '#6ad9ff', action: (S) => S.scenes.valeRecord() }
      ],
      encounters: [
        { id: 'lab_a', at: 620, title: 'Послушники Вэйла!', mult: { hp: 1.05, dmg: 0.95 }, foes: [['dark_acolyte', 900], ['dark_acolyte', 960], ['demon_eye', 1000], ['demon_eye', 400]] },
        { id: 'lab_guardian', at: 1050, boss: 'vale_guardian', bossX: 1300, scene: 'guardianIntro', after: 'guardianAfter' }
      ]
    },
    void_heart: {
      name: 'Сердце руин', region: 'void', chapter: 5, theme: 'voidrealm', width: 1000, interior: true,
      opts: { modules: ['crystal', 'banner', 'crystal'] },
      exits: { left: { to: 'void_lab', x: 1380 }, right: { blocked: 'Дальше — только Пустота.' } },
      encounters: [{ id: 'heart_queen', at: 260, boss: 'shadow_queen', bossX: 700, scene: 'queenIntro', after: 'queenAfter' }]
    },
    sky_path: {
      name: 'Горная тропа', region: 'sky', chapter: 6, theme: 'story_peaks', width: 1400,
      opts: { seed: 61, noBushes: true, props: [{ kind: 'stone', x: 240 }, { kind: 'ruin', x: 640 }, { kind: 'stone', x: 820 }, { kind: 'ruin', x: 1080 }, { kind: 'ruin', x: 1300 }] },
      exits: { left: { blocked: 'Вниз, в долину, — через карту.' }, right: { to: 'sky_archive', x: 70 } },
      npcs: [{ id: 'rik', x: 560, facing: -1, cond: (S) => !S.flag('rik_sky_done') }],
      objects: [
        { id: 'hawk', x: 1080, art: 'hawk', label: 'Подойти', glint: true, glintDy: 50, cond: (S) => Q().isActive('s_hawk') && !S.flag('got_hawk'), action: (S) => S.scenes.hawk() },
        pepper('pepper1', 300), pepper('pepper2', 940)
      ],
      encounters: [{ id: 'sky_path_a', at: 700, title: 'Гарпии!', mult: { hp: 1.1, dmg: 1 }, foes: [['harpy', 1000], ['harpy', 1060], ['harpy', 420]] }],
      triggers: [{ id: 'sky_arrive', at: 0, run: (S) => S.scenes.skyArrive() }, { id: 'sky_rik', at: 380, run: (S) => S.scenes.rikSky() }]
    },
    sky_archive: {
      name: 'Обсерватория', region: 'sky', chapter: 6, theme: 'skyruins', width: 1300, interior: true,
      opts: { modules: ['window', 'shelf', 'window', 'storage', 'window'] },
      exits: { left: { to: 'sky_path', x: 1340 }, right: { to: 'sky_peak', x: 70 } },
      objects: [
        { id: 'register', x: 360, art: 'desk', label: 'Осмотреть', action: (S) => S.scenes.register() },
        { id: 'vale_desk', x: 640, art: 'desk', label: 'Осмотреть', action: (S) => S.scenes.valePast() },
        { id: 'vale_page_3', x: 690, art: 'page', label: 'Поднять', glint: true, glintDy: 4, cond: (S) => S.flag('read_vale_past') && !PL.StorySave.data.secrets.diaryPages.includes('p3'), action: (S) => S.readDiary('p3') },
        { id: 'telescope', x: 960, art: 'telescope', label: 'Осмотреть', action: (S) => S.scenes.telescope() },
        pepper('pepper3', 1150)
      ],
      encounters: [{ id: 'archive_a', at: 760, title: 'Стражи обсерватории!', mult: { hp: 1.1, dmg: 1 }, foes: [['skeleton_mage', 1050], ['skeleton_archer', 1120], ['skeleton_warrior', 1180], ['harpy', 500]] }]
    },
    sky_peak: {
      name: 'Вершина', region: 'sky', chapter: 6, theme: 'skyruins', width: 1200, interior: true,
      opts: { modules: ['window', 'banner', 'window', 'trophy'] },
      exits: { left: { to: 'sky_archive', x: 1240 }, right: { blocked: 'Обрыв. Внизу — облака.' } },
      encounters: [{ id: 'peak_dragon', at: 280, boss: 'ancient_dragon', bossX: 820, scene: 'dragonIntro', after: 'dragonAfter' }]
    }
  });

  // ---------------- scenes ----------------
  Object.assign(SD.SCENES, {
    async voidArrive(S) {
      S.d.flags.reached_void = 1; PL.StorySave.persist(); PL.Quests.checkAll();
      await S.say([
        N('Земля здесь чёрная и стеклянная, как застывшая смола. Над руинами храма, прямо в небе, светится трещина — Разлом.'),
        N('От неё тянет холодом. И чем-то знакомым: запахом мокрого асфальта, которого в Порубежье не бывает.'),
        H('Дом... Он совсем близко. Прямо там, за трещиной.')
      ]);
    },
    async labNotes(S) {
      S.d.flags.found_lab = 1; PL.StorySave.persist(); PL.Quests.checkAll();
      await S.say([
        N('Стол завален чертежами. Схемы Разлома, расчёты, карты — склеп, копи, руины, соединённые одной линией.'),
        N('В центре листа — круг с трещиной и надпись: «СЕРДЦЕ ИСТОЧНИКА. Нужен проводник силы. Королева подойдёт».'),
        H('Он держит здесь кого-то. И выкачивает из него силу.'),
        N('Под чертежами — вырванный из тетради листок.')
      ]);
    },
    async lens(S) {
      PL.Quests.giveKeepsake('vale_lens');
      await S.say([N('На полу — треснувшая линза от очков. Вэйл, видимо, разбил её и сменил на запасную.'), N('Сквозь трещину мир выглядит чуть иначе: туман будто светится изнутри.')]);
    },
    async valeRecord(S) {
      await S.say([
        N('Кристалл вспыхивает голубым — и из него звучит спокойный, вежливый голос.'),
        V('Если вы это слушаете — значит, вы снова идёте по моему следу. Я впечатлён. Честно.'),
        V('Мой страж не даст вам пройти дальше. Это не угроза. Это просто... инженерия.'),
        V('Подумайте вот о чём. Вы тоже хотите домой. Мы с вами могли бы открыть эту дверь вместе.'),
        N('Кристалл гаснет.')
      ]);
    },
    async guardianIntro(S) {
      PL.Audio.sfx.explosion(); PL.World.camera.shake(10, 0.6);
      await S.wait(0.4);
      await S.say([N('Из ниши в стене с лязгом выходит машина из латуни и стали. В щелях её корпуса горит голубой свет Разлома.'), H('Инженерия, значит.')]);
    },
    async guardianAfter(S) {
      await S.say([N('Страж замирает. Голубой свет в его швах гаснет, шестерни останавливаются со скрежетом.'), N('Дальше, за лабораторией, кто-то тихо плачет.')]);
    },
    async queenIntro(S) {
      await S.say([
        N('В сердце руин висит женщина в короне, скованная латунными цепями. От цепей к машинам тянутся светящиеся жилы.'),
        { who: 'narrator', text: '«Ещё один... из-за тумана. Он тоже обещал мне свободу. Цепи порвутся — и я уже не смогу остановиться...»' },
        N('Цепи лопаются одна за другой.')
      ]);
    },
    async queenAfter(S) {
      await S.say([
        N('Тень рассыпается. На миг в воздухе проступает лицо — уже не чудовища, а просто очень уставшей женщины.'),
        { who: 'narrator', text: '«Спасибо... Он ищет Сердце Источника. Он не злой. Он просто очень давно один».' },
        { who: 'narrator', text: '«Небо помнит, кем он был...»' },
        N('Лицо растворяется, как дым над костром. Цепи на полу остывают.')
      ]);
      PL.Quests.checkAll();
    },
    async skyArrive(S) {
      S.d.flags.reached_sky = 1; PL.StorySave.persist(); PL.Quests.checkAll();
      await S.say([N('Тропа уходит вверх, к самым облакам. Ветер свистит в развалинах колонн, а внизу, далеко-далеко, виден Тихий Брод — крошечный, как игрушечный.'), H('Отсюда видно всё Порубежье. Красиво.')]);
    },
    async rikSky(S) {
      const ask = () => { if (!S.d.secrets.rikAsked.includes('sky')) S.d.secrets.rikAsked.push('sky'); PL.StorySave.persist(); };
      await S.say([
        R('Высоко забрались, а? Я, между прочим, задыхаюсь. Но молчу. Гордо.'),
        R('Здесь когда-то жили звездочёты. Смотрели на небо и искали Источник. Чудаки.'),
        {
          who: 'rik', text: 'Ну, спрашивай. Вижу же — хочешь.',
          choices: [
            { text: 'Откуда ты так много знаешь об этих местах?', effect: ask, next: [R('...Я здесь жил. Давно. Мальчишкой. Носил чай одному учёному и учился читать карты.'), N('Рик смотрит на руины обсерватории так, будто ждёт, что в окне сейчас загорится свет.'), R('Потом я сказал ему правду, и он меня выгнал. Вот и вся история. Короткая, как видишь.')] },
            { text: 'Пойдём со мной наверх?', next: [R('Нет. Туда я не пойду. Там... слишком много старых вещей. А старые вещи кусаются больнее волков.')] }
          ]
        },
        R('Иди. И если найдёшь там что-нибудь... про одного упрямого картографа — не рассказывай мне. Хотя нет. Расскажи. Потом.')
      ]);
      S.d.flags.rik_sky_done = 1; PL.StorySave.persist();
      const rik = S.npc('rik');
      if (rik) await rik.walkTo(-40, 70);
    },
    async hawk(S) {
      S.d.flags.got_hawk = 1;
      PL.Quests.addItem('hawk', 1);
      PL.Audio.sfx.pickup();
      await S.say([N('На обломке колонны сидит сокол. Одно крыло запуталось в обрывке старой сети.'), N('Ты осторожно распутываешь сеть. Сокол, подумав, перебирается тебе на плечо — тяжёлый и тёплый.'), H('Ну что, Ветер. Пора домой.')]);
    },
    async register(S) {
      await S.say([
        N('Старая книга учёта звездочётов. Последние записи — двадцать лет назад.'),
        N('«Ученики обсерватории: Эдгар Вэйл, пришлый, картограф. При нём — Рик, сирота из Тихого Брода, двенадцати лет».'),
        H('Рик... Так вот где он «просто проходил мимо».')
      ]);
    },
    async valePast(S) {
      S.d.flags.read_vale_past = 1; PL.StorySave.persist(); PL.Quests.checkAll();
      await S.say([
        N('Стол у окна. На нём — детский рисунок: дом, дерево и трое человечков. Подпись неровными буквами: «ПАПА, МАМА, ЛИЗЗИ».'),
        N('Рядом — письмо, так и не отправленное: «Лиззи, папа скоро вернётся. Купил тебе компас, как обещал. Будем вместе искать клады».'),
        H('Компас... Тот самый, что Рик отдал мне на дороге.'),
        N('Из-под рисунка выглядывает ещё одна страница дневника.')
      ]);
    },
    async telescope(S) {
      const lines = [N('Огромный бронзовый телескоп. На стене рядом — карта звёзд: семь ярких точек вокруг одной тёмной.')];
      if (Q().isActive('s_stars') && !S.flag('got_star_map')) {
        lines.push(N('Ты аккуратно перерисовываешь карту на бумагу Илвы. Получается кривовато, но точки на своих местах.'));
        await S.say(lines);
        S.d.flags.got_star_map = 1;
        PL.Quests.addItem('star_map', 1);
        PL.UI.showToast('Найдено: Карта звёзд');
      } else await S.say(lines.concat([N('Красиво. Звездочёты верили, что тёмная звезда в центре и есть Источник.')]));
    },
    async dragonIntro(S) {
      PL.Audio.sfx.bossRoar(); PL.World.camera.shake(14, 0.8);
      await S.wait(0.5);
      await S.say([N('Над вершиной поднимается тень — огромная, крылатая. Древний Дракон, страж обсерватории, проснулся.'), N('Похоже, он не различает, кто здесь ученик, а кто вор.'), H('Я не вор. Но и отступать некуда.')]);
    },
    async dragonAfter(S) {
      await S.say([
        N('Древний Дракон рушится на камни и рассыпается искрами, как угасший костёр. Страж обсерватории наконец может отдохнуть.'),
        N('Ветер стихает. Отсюда, с вершины, видно всё Порубежье — и далеко на востоке шпиль старого Собора.'),
        H('Пора домой. В Тихий Брод.')
      ]);
      PL.Quests.checkAll();
    }
  });
})();
