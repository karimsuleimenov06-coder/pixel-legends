// Story campaign, part 2 (2.1): chapter 3 «Старый склеп» and chapter 4 «Огненные копи».
// Adds bosses, quests, locations, scenes, Vale's diary and dialogues on top of PL.StoryData (storydata.js).
window.PL = window.PL || {};

(function () {
  const SD = PL.StoryData, Q = () => PL.Quests;
  const H = SD.H, N = SD.N, R = SD.R, say = SD.say;
  const V = say('vale'), B = say('bram');
  const enemy = (id) => PL.ENEMY_DEFS.find(d => d.id === id);
  const boss = (id) => PL.BOSS_DEFS.find(d => d.id === id);

  // ---------------- bosses used by the story (copies: the regular modes' defs stay as they are) ----------------
  SD.BOSSES = {
    pack_leader: { def: SD.PACK_LEADER, mult: { hp: 1, dmg: 1 }, keepsake: 'pack_claw' },
    bone_king: { def: Object.assign({}, boss('bone_king'), { summonPool: [enemy('skeleton_warrior'), enemy('zombie')] }), mult: { hp: 0.62, dmg: 0.72 } },
    fire_golem: { def: Object.assign({}, boss('fire_golem')), mult: { hp: 0.66, dmg: 0.75 } }
  };

  // ---------------- Vale's diary (5 pages over the whole story; part 2 has the first) ----------------
  SD.DIARY = {
    p1: {
      title: 'Страница первая',
      text: ['«Тридцать лет. Я считал дни на стене, пока не кончилась стена.',
        'Я шёл домой по лесной дороге. Была гроза. У меня в кармане лежало письмо дочери — я так и не успел его отправить.',
        'Здешние люди добры. Но их доброта — как тёплое одеяло на чужой постели. Я хочу домой. Я найду дорогу, чего бы это ни стоило».']
    }
  };
  SD.DIARY_TOTAL = 5;

  // ---------------- side quests of part 2 ----------------
  Object.assign(SD.QUESTS, {
    s_comrade: {
      title: 'Старый долг', type: 'side', giver: 'torvald', turnIn: 'torvald',
      desc: 'В Старом склепе похоронен Ивар — товарищ Торвальда по полку. Торвальд просит найти его шлем, пока его не утащили мертвецы.',
      objectives: [{ id: 'helmet', kind: 'item', target: 'ivar_helmet', count: 1, consume: true, text: 'Найти шлем Ивара в склепе' }],
      rewards: { xp: 120, keepsake: 'torvald_badge' }
    },
    s_ore: {
      title: 'Огненная руда', type: 'side', giver: 'torvald', turnIn: 'torvald',
      desc: 'Торвальду нужна огненная руда из копей: красная, светится изнутри. Из неё выходит сталь, что не тупится годами.',
      objectives: [{ id: 'ore', kind: 'item', target: 'ore', count: 3, consume: true, text: 'Добыть огненную руду в копях' }],
      rewards: { xp: 140, statPoints: 2 }
    },
    s_lanterns: {
      title: 'Свет для шахтёров', type: 'side', giver: 'bram',
      desc: 'Остальные шахтёры прячутся в боковых штольнях. Брам просит зажечь три сигнальных фонаря, чтобы они нашли дорогу к выходу.',
      objectives: [{ id: 'lit', kind: 'item', target: 'lantern', count: 3, text: 'Зажечь сигнальные фонари в верхних штольнях' }],
      rewards: { xp: 150, skillPoints: 1 }
    }
  });

  // ---------------- dialogues ----------------
  SD.DIALOGUES.rik = function (S) {
    if (S.locId === 'mines_gate') return [R('Иди-иди. Я тут посижу, посторожу вход. Если что — кричи. Я убегу первым и позову на помощь.')];
    return [R('Туман сегодня густой, как каша у Огги. А я тебе ещё не рассказывал про Огги? Расскажу. Потом.'), R('Иди на восток, через чащу. Встретимся на дороге к Тихому Броду.')];
  };

  SD.DIALOGUES.bram = function (S) {
    const lines = [];
    if (S.locId === 'tavern') {
      lines.push(B('А, наш спаситель! Садись, садись. Огги, ещё кружку!'),
        B('Я всё думаю про того человека в синем. Он ведь не злой был. Извинился даже, когда гоблинов на нас натравил. Вот это и страшно.'));
      return lines;
    }
    if (!S.flag('met_bram')) {
      lines.push({ effect: () => S.set('met_bram') },
        B('Кто здесь?! А... человек. Живой. Слава Источнику.'),
        B('Брам я. Бригадир. Нас было восемь. Пришёл чужак — высокий, в синем плаще, очки блестят. Вежливый такой. Попросил нас уйти из глубокого забоя.'),
        B('Мы не ушли. Тогда пришли гоблины. А потом там, внизу, что-то... проснулось. Огромное. Горячее.'),
        B('Ребята разбежались по боковым штольням. Без света оттуда не выбраться.'),
        B('Там, вдоль штолен, висят сигнальные фонари. Зажги их — и наши найдут дорогу к выходу.'),
        { effect: () => Q().start('s_lanterns') },
        H('А чужак?'),
        B('Ушёл вниз. В глубокий забой. Туда, где жар. Если пойдёшь за ним — береги голову.'));
      return lines;
    }
    lines.push(B(Q().isDone('s_lanterns') ? 'Слышишь голоса? Это наши! Выбираются! Спасибо тебе.' : 'Фонари, друг. Три фонаря в верхних штольнях. Без них ребятам не выйти.'));
    if (!S.flag('boss_fire_golem')) lines.push(B('А в глубокий забой — в самый конец штолен, направо. Только не спеши.'));
    return lines;
  };

  // ---------------- small helpers for objects ----------------
  const cache = (id, x, art, text) => ({ id, x, art, label: 'Осмотреть', glint: true, glintDy: 10, cond: () => Q().isActive('s_caches') && !PL.StorySave.data.secrets.caches.includes(id), action: (S) => S.findCache(id, text) });
  const stone = (id, x, text) => ({ id, x, art: 'runestone', label: 'Осмотреть', glint: true, glintDy: 22, cond: (S) => !S.flag('got_' + id), action: (S) => S.readStone(id, text) });
  const ore = (id, x) => ({ id, x, art: 'ore', label: 'Добыть', glint: true, glintDy: 6, glow: true, glowY: 6, glowR: 30, glowColor: '#ff7a2a', cond: (S) => Q().isActive('s_ore') && !S.flag('got_' + id), action: (S) => S.pickItem(id, 'ore', 'Огненная руда') });
  const lantern = (id, x) => [
    { id, x, art: 'lantern_off', label: 'Зажечь', cond: (S) => !S.flag('lit_' + id), action: (S) => S.lightLantern(id) },
    { id: id + '_on', x, art: 'lantern_on', glow: true, glowY: 30, glowR: 80, glowColor: '#ffd08a', cond: (S) => S.flag('lit_' + id) }
  ];

  // ---------------- locations ----------------
  Object.assign(SD.LOCATIONS, {
    crypt_road: {
      name: 'Дорога к склепу', region: 'crypt', chapter: 3, theme: 'story_dusk', width: 1200,
      opts: {
        seed: 33, buildings: [{ kind: 'crypt', x: 960 }],
        props: [{ kind: 'deadtree', x: 180 }, { kind: 'grave', x: 560 }, { kind: 'grave', x: 600 }, { kind: 'grave', x: 655 }, { kind: 'deadtree', x: 720 }, { kind: 'grave', x: 780 }, { kind: 'grave', x: 1120 }, { kind: 'fence', x: 470, len: 60 }]
      },
      exits: { left: { to: 'mill', x: 1240 }, right: { blocked: 'За склепом — только болота и туман.' } },
      objects: [{ id: 'door_crypt', x: 960, label: 'Войти', door: true, action: (S) => S.goTo('crypt_halls', 80) }],
      encounters: [{ id: 'crypt_road_dead', at: 520, title: 'Мертвецы!', mult: { hp: 0.9, dmg: 0.85 }, foes: [['zombie', 820], ['zombie', 880], ['skeleton_warrior', 300]] }],
      triggers: [{ id: 'crypt_arrive', at: 0, run: (S) => S.scenes.cryptRoad() }]
    },
    crypt_halls: {
      name: 'Старый склеп', region: 'crypt', chapter: 3, theme: 'crypt', width: 1500, interior: true,
      exits: { left: { to: 'crypt_road', x: 960 }, right: { to: 'crypt_throne', x: 70 } },
      objects: [
        { id: 'door_out', x: 40, art: 'door', label: 'Выйти', door: true, action: (S) => S.goTo('crypt_road', 960) },
        { id: 'ivar_grave', x: 760, art: 'tomb', label: 'Осмотреть', action: (S) => S.readTomb() },
        { id: 'ivar_helmet', x: 790, art: 'helmet', label: 'Поднять', glint: true, glintDy: 8, cond: (S) => Q().isActive('s_comrade') && !S.flag('got_ivar_helmet'), action: (S) => S.pickItem('ivar_helmet', 'ivar_helmet', 'Шлем Ивара') },
        { id: 'clasp', x: 1120, art: 'clasp', label: 'Осмотреть', glint: true, glintDy: 3, cond: (S) => !S.flag('got_clasp'), action: (S) => S.scenes.clasp() },
        cache('cache_crypt', 420, 'urn', 'В старой вазе у стены — мешочек. Внутри: стеклянные бусины, огарок свечи и записка: «КЛАД. ТИМ. НЕ СТРАШНО».'),
        stone('stone_crypt', 1330, 'Древняя плита в стене склепа. Те же знаки: круг с трещиной, но вокруг уже не семь точек, а шесть — одна стёрта, будто её выскоблили ножом.')
      ],
      encounters: [
        { id: 'halls_a', at: 300, title: 'Мертвецы!', mult: { hp: 0.9, dmg: 0.85 }, foes: [['skeleton_warrior', 560], ['skeleton_warrior', 620], ['skeleton_archer', 700]] },
        { id: 'halls_b', at: 900, title: 'Мертвецы!', mult: { hp: 0.9, dmg: 0.85 }, foes: [['zombie', 1150], ['skeleton_warrior', 1220], ['skeleton_archer', 1300], ['zombie', 640]] }
      ]
    },
    crypt_throne: {
      name: 'Тронный зал склепа', region: 'crypt', chapter: 3, theme: 'crypt', width: 1000, interior: true,
      opts: { modules: ['trophy', 'banner', 'trophy'] },
      exits: { left: { to: 'crypt_halls', x: 1440 }, right: { blocked: 'Глухая стена с барельефом короны.' } },
      objects: [
        { id: 'tablets', x: 880, art: 'tablets', label: 'Забрать', glint: true, glintDy: 16, cond: (S) => S.flag('boss_bone_king') && !S.flag('got_tablets'), action: (S) => S.scenes.tablets() }
      ],
      encounters: [{ id: 'throne_king', at: 260, boss: 'bone_king', bossX: 700, scene: 'boneKing', after: 'boneKingAfter' }]
    },
    mines_gate: {
      name: 'У Огненных копей', region: 'mines', chapter: 4, theme: 'story_quarry', width: 1100,
      opts: {
        seed: 41, noBushes: true, buildings: [{ kind: 'mine', x: 900 }],
        props: [{ kind: 'rocks', x: 200 }, { kind: 'minecart', x: 430 }, { kind: 'rocks', x: 560 }, { kind: 'torch', x: 830 }, { kind: 'torch', x: 972 }, { kind: 'rocks', x: 1060 }]
      },
      exits: { left: { blocked: 'Дорога назад, в Тихий Брод, — через карту.' }, right: { blocked: 'Дальше — отвесный склон карьера.' } },
      npcs: [{ id: 'rik', x: 520, facing: -1, cond: (S) => !S.flag('rik_mines_done') }],
      objects: [
        { id: 'door_mine', x: 900, label: 'Войти', door: true, action: (S) => S.goTo('mines_upper', 80) },
        cache('cache_mines', 470, 'sack', 'За перевёрнутой вагонеткой — коробка из-под гвоздей. Внутри: рогатка, три ореха и рисунок шахты с подписью «ТУТ ЖИВЁТ ДРАКОН».')
      ],
      triggers: [{ id: 'mines_arrive', at: 0, run: (S) => S.scenes.minesArrive() }, { id: 'mines_rik', at: 300, run: (S) => S.scenes.rikMines() }]
    },
    mines_upper: {
      name: 'Верхние штольни', region: 'mines', chapter: 4, theme: 'volcanic', width: 1600, interior: true,
      opts: { modules: ['storage', 'forge', 'crystalOrange', 'storage', 'trophy'] },
      exits: { left: { to: 'mines_gate', x: 900 }, right: { to: 'mines_deep', x: 70, cond: (S) => S.flag('met_bram'), closed: 'Сначала нужно найти пропавших шахтёров.' } },
      npcs: [{ id: 'bram', x: 440, facing: -1, cond: (S) => !S.flag('miners_free') }],
      objects: [
        { id: 'door_out', x: 40, art: 'door', label: 'Выйти', door: true, action: (S) => S.goTo('mines_gate', 900) },
        ...lantern('lantern1', 620), ...lantern('lantern2', 960), ...lantern('lantern3', 1420),
        ore('ore1', 700), ore('ore2', 1060), ore('ore3', 1500),
        stone('stone_mines', 1300, 'Плита, вросшая в стену штольни. Круг с трещиной — и пять точек вокруг. Трещина на этой плите шире, чем на прошлых.')
      ],
      encounters: [
        { id: 'upper_a', at: 260, title: 'Гоблины!', mult: { hp: 1, dmg: 0.9 }, foes: [['goblin_grunt', 520], ['goblin_grunt', 580], ['goblin_archer', 660]] },
        { id: 'upper_b', at: 760, title: 'Засада!', mult: { hp: 1, dmg: 0.9 }, foes: [['cave_bat', 1000], ['cave_bat', 1050], ['goblin_grunt', 1080], ['goblin_archer', 500]] },
        { id: 'upper_c', at: 1250, title: 'Гоблины!', mult: { hp: 1, dmg: 0.9 }, foes: [['lava_slime', 1480], ['goblin_grunt', 1520], ['goblin_archer', 1560]] }
      ]
    },
    mines_deep: {
      name: 'Глубокий забой', region: 'mines', chapter: 4, theme: 'volcanic', width: 1100, interior: true,
      opts: { modules: ['crystalOrange', 'forge', 'crystalOrange'] },
      exits: { left: { to: 'mines_upper', x: 1530 }, right: { blocked: 'Обвал. Вэйл ушёл туда, куда не пройти.' } },
      npcs: [{ id: 'vale', x: 760, facing: -1, cond: (S) => !S.flag('vale_left_mines') }],
      objects: [
        { id: 'vale_page_1', x: 900, art: 'page', label: 'Поднять', glint: true, glintDy: 4, cond: (S) => S.flag('boss_fire_golem') && !PL.StorySave.data.secrets.diaryPages.includes('p1'), action: (S) => S.readDiary('p1') }
      ],
      encounters: [{ id: 'deep_golem', at: 280, boss: 'fire_golem', bossX: 860, scene: 'valeMines', after: 'golemAfter' }]
    }
  });
  // the freed miner comes to the tavern
  SD.LOCATIONS.tavern.npcs.push({ id: 'bram', x: 230, facing: 1, cond: (S) => S.flag('miners_free') });

  // ---------------- scenes ----------------
  SD.SCENES = Object.assign(SD.SCENES || {}, {
    async cryptRoad(S) {
      S.d.flags.reached_crypt = 1; PL.StorySave.persist(); PL.Quests.checkAll();
      await S.say([
        N('Солнце садится за старым кладбищем. Кресты покосились, над могилами висит холодный голубой огонёк.'),
        H('Вот он, Старый склеп. Отсюда и выходят мертвецы.'),
        N('Где-то впереди скрипит земля — будто кто-то выбирается из-под неё.')
      ]);
    },
    async clasp(S) {
      S.d.flags.got_clasp = 1; PL.StorySave.persist();
      await S.say([
        N('На полу блестит медная застёжка — от дорожного плаща. Не ржавая, не пыльная. Её потеряли совсем недавно.'),
        N('Рядом на пыли — следы сапог и ровные царапины, будто кто-то что-то измерял линейкой.'),
        H('Кто-то был здесь до меня. И точно не мертвец.')
      ]);
    },
    async boneKing(S) {
      PL.Audio.sfx.bossRoar(); PL.World.camera.shake(8, 0.6);
      await S.wait(0.5);
      await S.say([
        N('В тронном зале тихо. Слишком тихо. Кости у подножия трона вдруг начинают шевелиться — и собираются в фигуру в короне.'),
        { who: 'narrator', text: '«КТО... ПОТРЕВОЖИЛ... МОЙ СОН?» — голос звучит прямо в голове.' },
        H('Не я. Но разбираться, похоже, мне.')
      ]);
    },
    async boneKingAfter(S) {
      await S.say([
        N('Король Костей рассыпается. Корона катится по полу и замирает.'),
        N('Синий огонь в глазницах гаснет — и по всему склепу становится тихо. По-настоящему тихо.'),
        N('У алтаря за троном лежат каменные таблички, покрытые знаками.')
      ]);
    },
    async tablets(S) {
      S.d.flags.got_tablets = 1; PL.StorySave.persist();
      PL.Audio.sfx.pickup();
      await S.say([N('Три каменные таблички, тяжёлые и холодные. Знаки на них похожи на те, что выбиты на камнях в лесу.'), H('Илва будет в восторге. Пора возвращаться в Тихий Брод.')]);
      PL.Quests.checkAll();
    },
    async minesArrive(S) {
      await S.say([
        N('Карьер Огненных копей. Тишина — ни стука кирок, ни скрипа вагонеток. Из чёрного зева шахты тянет жаром.'),
        H('Шахтёры должны быть где-то внутри.')
      ]);
    },
    async rikMines(S) {
      const ask = () => { if (!S.d.secrets.rikAsked.includes('mines')) S.d.secrets.rikAsked.push('mines'); PL.StorySave.persist(); };
      await S.say([
        R('Опять ты! Мир тесен. Особенно этот.'),
        R('Не смотри так. Я просто проходил мимо. Я всегда просто прохожу мимо, это моё главное умение.'),
        R('Видел тут человека в синем плаще. Вежливый. Слишком вежливый. Поздоровался со мной по имени, хотя я его не называл.'),
        {
          who: 'rik', text: 'Ну, что хотел спросить?',
          choices: [
            { text: 'Что тебе известно о человеке в синем?', next: [R('Что он не отсюда. Как и ты. Такие, как вы, ходят по-другому — будто земля под ногами вот-вот исчезнет.')] },
            { text: 'Рик, почему ты всегда уходишь от вопросов о себе?', effect: ask, next: [R('Потому что вопросы о себе — самые тяжёлые. Я ношу их в рюкзаке. Видишь, какой он большой?'), N('Рик смеётся. Но рука на лямке рюкзака сжата так, что побелели пальцы.'), R('Когда-нибудь расскажу. Обещаю. Не сегодня.')] }
          ]
        },
        R('Ладно. Иди вниз. Я посторожу вход. Если что — кричи погромче, я убегу первым и позову на помощь.')
      ]);
      S.d.flags.rik_mines_done = 1; PL.StorySave.persist();
      const rik = S.npc('rik');
      if (rik) await rik.walkTo(-40, 80);
    },
    async valeMines(S) {
      const vale = S.npc('vale');
      if (vale) vale.facing = -1;
      await S.say([
        N('В глубоком забое жарко, как в кузнечном горне. Посреди зала стоит высокий худой человек в тёмно-синем плаще и что-то пишет в тетрадь.'),
        V('А. Вы, должно быть, тот самый пришлый. Простите, что не подаю руки — она в чернилах.'),
        V('Эдгар Вэйл. Картограф.'),
        {
          who: 'vale', text: 'Вы ведь пришли с вопросами. Задавайте, у нас есть минута.', repeat: true, again: 'Ещё что-нибудь?',
          choices: [
            { text: 'Где шахтёры?', once: true, next: [V('Живы, полагаю. Я просил их уйти. Они не послушали. Пришлось попросить... настойчивее.'), V('Гоблины — не лучшие помощники, согласен. Но других у меня не было.')] },
            { text: 'Что ты здесь ищешь?', once: true, next: [V('Карту. Точнее, её недостающую часть. Под этой горой проходит жила — трещина, по которой течёт сила Источника.'), V('Склеп, копи, руины — всё это точки на одной линии. Я почти дочертил её.')] },
            { text: 'Ты тоже пришёл из другого мира?', once: true, effect: () => { S.d.decisions.valeAskedPast = 1; PL.StorySave.persist(); }, next: [N('Вэйл на мгновение замирает. Перо останавливается над страницей.'), V('...Наблюдательно. Тридцать лет назад я тоже шёл домой по лесной дороге. Была гроза.'), V('Я давно перестал искать дорогу назад. Теперь я ищу кое-что получше: дверь, которую можно открыть самому.')] },
            { text: 'Хватит разговоров.', end: true }
          ]
        },
        V('Жаль. Мне правда было любопытно с вами поговорить. Нас здесь так мало.'),
        V('Голем, будь любезен, проводи гостя. Только не насовсем — гость мне ещё пригодится.')
      ]);
      if (vale) await vale.walkTo(PL.World.width + 40, 70);
      S.d.flags.vale_left_mines = 1; PL.StorySave.persist();
      PL.Audio.sfx.explosion(); PL.World.camera.shake(14, 0.7);
      await S.wait(0.5);
    },
    async golemAfter(S) {
      S.d.flags.miners_free = 1; PL.StorySave.persist();
      await S.say([
        N('Голем трескается и оседает грудой остывающего камня.'),
        N('Откуда-то сверху доносятся голоса — шахтёры выбираются из штолен наружу.'),
        N('А на полу, у обвала, где скрылся Вэйл, лежит сложенный листок, выпавший из чужой тетради.')
      ]);
      PL.Quests.checkAll();
    }
  });
})();
