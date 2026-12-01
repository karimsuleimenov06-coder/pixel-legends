// Pixel-art data for every character: reusable head/torso grids + per-character palettes.
// Grids face right. '.' is transparent; every other letter is looked up in the character's palette.
window.PL = window.PL || {};

(function () {
  // ---------------- Heads ----------------
  const HEAD_HELM = [
    '...rRR......', '..rRRMMMMm..', '..RMWWMMMMm.', '.rMWMMMMMMMm', '.rMMMMMMMMMm', '..dmmmmmmmMm',
    '..mMSSSSSSm.', '..mMSSSSeEm.', '..mMSSSSSSSs', '..mMsSSSSSs.', '...m.sssss..', '............'
  ];
  const HEAD_BARE = [
    '............', '...HHHHHH...', '..HYYHHHHHH.', '.hHHHHHHHHHH', '.hHHHHSSSSSH', '.hHHHSSSSSS.',
    '.hHHSSSSeES.', '..hHSSSSSSSS', '..hHsSSSSSs.', '...hsSSSSs..', '....sssss...', '............'
  ];
  const HEAD_HOOD = [
    '....HHHH....', '...HYHHHH...', '..HYHHHHHH..', '.hHHHHHHHHH.', '.hHHHHHHHHHH', '.hHHHddSSSHH',
    '.hHHdSSSeEH.', '.hHHdSSSSSS.', '.hHHHsSSSSH.', '..hHHHsssH..', '...hHHHHh...', '............'
  ];
  const HEAD_WIZARD = [
    '....aA........', '.....aAA......', '......aAA.....', '.....aAAAA....', '....aAALAAA...', '...aAAAALAAA..',
    '...aRRRRRRRR..', '.aAAAAAAAAAAAa', '...hHSSSSSSS..', '...hHSSSSeES..', '...hHSSSSSSSS.', '...hHHSSSSSs..',
    '....hHHHHHHH..', '.....hHHHHH...', '......hHHh....', '..............'
  ];
  const HEAD_SKULL = [
    '............', '...TTTTTT...', '..TTWTTTTTT.', '.tTWTTTTTTTT', '.tTTTTTTTTTT', '.tTTTddTTddT',
    '.tTTTdETTdET', '..tTTTTTdTT.', '..tTTTTTTTT.', '...tTdTdTdT.', '...tTTTTTT..', '............'
  ];
  const HEAD_ORC = [
    '............', '....HHHH....', '...SHHHHSS..', '..SSSSSSSSS.', '.sSSSSSSSSSS', 'ssSdddSSddS.',
    '.sSSSSSeESS.', '.sSSSSSSSSSS', '.sSSSSTSSTS.', '..sSSSTSSTs.', '...sssssss..', '............'
  ];
  const HEAD_HELM_CLOSED = [
    '....MMMM....', '..MMWWMMMM..', '.MMWMMMMMMm.', '.MWMMMMMMMMm', '.MMMMMMMMMMm', '.mMMMdddddEm',
    '.mMMMMMMMMMm', '.mMMMMMdMdMm', '.mmMMMMMMMm.', '..mmMMMMMm..', '....mmmm....', '............'
  ];
  const HEAD_GOLEM = [
    '............', '..AAAAAAAA..', '.ALAAAaAAAA.', 'ALAAAAAAAAAa', 'AAAaAAAAAAAa', 'AAAAAAEEAAAa',
    'aAAAAAEEAAa.', 'aAAaAAAAAAa.', '.aAAARRRAAa.', '..aaAAAAaa..', '....aaaa....', '............'
  ];
  const HEAD_GOBLIN = [
    '............', '....gGGGg...', '...gGGGGGGg.', 'dg.gGGGGGGGg', '.dggGGGGGGGg', '..dgGGGGeEGg',
    '...gGGGGGGGG', '...gGGGGGGG.', '...gGGGTgTg.', '....gGGGGg..', '.....dggg...', '............'
  ];

  // ---------------- Head overlays ----------------
  const MASK_HOOD = { dx: 5, dy: 7, rows: ['BBBBBB', 'BBBBB.', '.BBB..'] };
  const MASK_BARE = { dx: 4, dy: 7, rows: ['BBBBBBBB', '.BBBBBB.', '..BBBB..'] };
  const LONG_HAIR = { dx: 0, dy: 5, rows: ['.hH.', 'hHH.', 'hHH.', 'hHh.', 'hH..', 'hH..', 'h...'] };
  const CROWN = { dx: 3, dy: -2, rows: ['G.G.G.G', 'GRGGGRG', 'GGGGGGG'] };
  const HORNS = { dx: 0, dy: -3, rows: ['k..........k', 'kk........kk', '.kk......kk.'] };
  const FEATHERS = { dx: 2, dy: -4, rows: ['..R.R...', '.RrRrR..', 'RrRrRrR.', '.GGGGG..'] };
  const BERSERK_HELM = { dx: 0, dy: -2, rows: ['k..........k', 'kk........kk', '.kMMMMMMMMk.', '.MWMMMMMMMm.', '.mMMMMMMMMm.'] };

  // ---------------- Torsos ----------------
  const TORSO_ARMOR = [
    '.mMMMMMMm.', 'mMWMRRMMMm', 'mMMMRRMMMm', '.dMMRRMMd.', '.mMMRRMMm.', '.mMMRrMMm.',
    '.mMMRRMMm.', '.BBBbbBBB.', '.rRRRRRRr.', '.rRRrRRRr.', '.rRRRRrRr.', '..r....r..'
  ];
  const TORSO_ROBE = [
    '.aAAAAAAa.', 'aALAAAAAAa', 'aAAAAGAAAa', '.aAABBAAa.', '.aALBBAAa.', '.aAABBAAa.', '.aAABBAAa.', '.GGGGGGGG.',
    '.aAABBAAa.', '.aAABBAAa.', 'aAALBBAAAa', 'aAAABBAAAa', 'aAAABBAAAa', 'aAAABBAAAa', 'aAAaBBaAAa', 'aaaaBBaaaa'
  ];
  const TORSO_LEATHER = [
    '.aAAAAAAa.', 'aALABAAAAa', 'aAAAABAAAa', '.aAAAABAa.', '.aLAAAABa.', '.aAAAAAAa.',
    '.aAAAAAAa.', '.bBBGBBBb.', '.aAAAAAAa.', '.aAaAAaAa.', '.aAAAAAAa.', '.a.aAAa.a.'
  ];
  const TORSO_RIBS = [
    '.tTTTTTTt.', 'tTTTTTTTTt', '.T.TTTT.T.', '.TT.TT.TT.', '.T.TTTT.T.', '.TT.TT.TT.',
    '..T.TT.T..', '....TT....', '....TT....', '..tTTTTt..', '.tTTddTTt.', '.TT....TT.'
  ];
  const TORSO_RAGS = [
    '.gGGGGGGg.', '.cCCCCCCc.', '.cCCCCCCc.', '.cCCcCCCc.', '.cCCCCCCc.',
    '.kkkkkkkk.', '.cCCCCCCc.', '.cCcCCcCc.', '.c.cC.cC..'
  ];
  const TORSO_ORC = [
    '.sSSSSSSSSs.', 'sSSSSSSSSSSs', 'sSSLSSSSSSSs', 'sSSSSBSSSSSs', '.sSSSSBSSSs.', '.sSSSSSBSSs.',
    '.sSSSSSSBSs.', '.sSSSSSSSSs.', '.bBBBGBBBBb.', '.cCCCCCCCCc.', '.cCCcCCcCCc.', '.c.cC..Cc.c.'
  ];
  const TORSO_PLATE = [
    '.mMMMMMMMMm.', 'mMWMMMMMMMMm', 'mMMWMRRMMMMm', 'dMMMMRRMMMMd', '.mMMMRRMMMm.', '.mMMMRRMMMm.',
    '.mMMMRRMMMm.', '.mMMMRRMMMm.', '.BBBBbbBBBB.', '.mMMrRRrMMm.', '.mMMrRRrMMm.', '.mm.rRRr.mm.'
  ];
  const TORSO_ROCK = [
    '..aAAAAAAAAa..', '.aALAAAAARAAa.', 'aALAAAaAARAAAa', 'aAAAARRAAAAAAa', 'aAAAAARAAaARAa', 'aAaAAAARRAARAa',
    '.aAARAAAARAAa.', '.aAARRAAAAAAa.', '.aAAAAAARaAAa.', '..aAAAAAARAa..', '..aAAaAAAAAa..', '...aaa..aaa...'
  ];

  // ---------------- Extra heads / torsos (new enemies) ----------------
  const HEAD_ZOMBIE = [
    '............', '...hHH.hH...', '..hHHHHHHH..', '.hHHHHHHHHH.', '.hHHSSSSSSH.', '.hHSSSSSSSS.',
    '..hSSdESSeE.', '..hSSSSSSSS.', '..sSSSSSSSs.', '...sSdTdTs..', '....sssss...', '............'
  ];
  const TORSO_TORN = [
    '.cCCCCCCc.', 'cCLCCCCCCc', 'cCCCSCCCCc', '.cCCSSCCc.', '.cCCCSCCc.', '.cCCCCCCc.',
    '.bBBBBBBb.', '.pPPPPPPp.', '.pPPpPPPp.', '.pP.pPP.p.', '.p...p....'
  ];
  const HEAD_MUMMY = [
    '............', '...wWWWWw...', '..wWdWWWWW..', '.wWWWWdWWWW.', '.wWdWWWWWdW.', '.wWWWWWWWWW.',
    '.wWWdWdEWdE.', '..wWWWWWWWW.', '..wWdWWWdWW.', '...wWWWWWw..', '....wwwww...', '............'
  ];
  const TORSO_MUMMY = [
    '.wWWWWWWw.', 'wWdWWWWWdW', 'wWWWdWWWWw', '.wWWWWdWw.', '.wdWWWWWw.', '.wWWWdWWw.',
    '.wWWWWWdw.', '.wWdWWWWw.', '.wWWWWdWw.', '.wWWdWWWw.', '.wWWWWWWw.', '.w.dW.Ww..'
  ];
  const TORSO_PHARAOH = [
    '.GBGBGBGG.', 'GBGBGBGBGG', 'wGGRGGGGdW', '.wWWWWdWw.', '.wdWWWWWw.', '.wWWWdWWw.',
    '.wWWWWWdw.', '.GGGGGGGG.', '.BWBWBWBW.', '.BWBWBWBW.', '.BWBWBWBW.', '.B.BW.BW..'
  ];
  const NEMES = { dx: 0, dy: -2, rows: ['....gGGg....', '..gGBGGBGgR.', '.gGBGGBGGBg.', 'gGB.........', 'gBG.........', 'gGB.........', 'gBG.........', '.gB.........', '.gG.........'] };
  const HEAD_IMP = [
    '.k.......k..', '.kk.....kk..', '..kRRRRRk...', '..RRRRRRRR..', '.rRRRRRRRRR.', '.rRRRdddRdd.',
    '.rRRRReERReE', '..rRRRRRRRRR', '..rRRRTRTRR.', '...rRRRRRr..', '....rrrrr...'
  ];
  const TORSO_IMP = [
    '..rRRRRr..', '.rRLRRRRr.', '.rRRRRRRr.', '..rRRRRr..', '..rRRRRr..', '..bBBBBb..',
    '..rRRRRr..', '..rR..Rr..', '..r....r..'
  ];
  const HEAD_MUSHROOM = [
    '...rRRRRRr....', '..rRWRRRRRRr..', '.rRWWRRRWWRRr.', 'rRRRRRRRWWRRRr', 'rRRRRRRRRRRRRr', '.rrrrrrrrrrrr.',
    '....sSSSSSs...', '....sSSeESS...', '....sSSSSSs...', '....sSSdSSs...', '.....sSSSs....'
  ];
  const TORSO_STALK = [
    '...sSSs...', '..sSSSSs..', '..sSLSSs..', '..sSSSSs..', '..sSSSSs..', '..sSSSSs..',
    '..sSSSSs..', '.sSSSSSSs.', '.ssssssss.'
  ];

  // ---------------- Non-humanoid parts ----------------
  const WOLF_BODY = [
    '...aaAAAAAAAAa....', '.aAAALLAAAAAAAAa..', 'aAAAAAAAAAAAAAAAa.', 'aAAAAAAAAAAAAAAAAa',
    'aAAAAAAAAAAAAAAAAa', '.aAAAAAAAAAAAAAAa.', '..aaaAAAAAAAaaa...'
  ];
  const WOLF_HEAD = ['..a..a.....', '.aAaaA.....', '.aAAAAAa...', '.aAAAEAAAAa', 'aAAAAAAAAAd', 'aAAAAATaTa.', '.aAAAa.....'];
  const WOLF_HEAD_OPEN = ['..a..a.....', '.aAaaA.....', '.aAAAAAa...', '.aAAAEAAAAa', 'aAAAAAAAAAd', 'aAAAATdTdT.', 'aAAAd......', '.aAAATTTa..'];
  const DRAGON_HEAD = ['..hh..........', '...hhAAAA.....', '..AAAAAAAAA...', '.AAALAAAEAAA..', 'AAAAAAAAAAAAAd', 'aAAAAATaTaTaa.', '.aaAAAAAAAa...', '...aaaaaa.....'];
  const DRAGON_HEAD_OPEN = ['..hh..........', '...hhAAAA.....', '..AAAAAAAAA...', '.AAALAAAEAAA..', 'AAAAAAAAAAAAAd', 'aAAAATTTTTTT..', 'aAAAOOOOOOO...', '.aAATTTTTTT...', '..aaAAAAAAAa..', '....aaaaaa....'];

  const quiver = (F, w, Q, q) => ({ type: 'grid', dx: -4, dy: -3, rows: ['.F.F..', '.wFwF.', '.QQQQ.', '.QqqQ.', '.QQQQ.', '.QqqQ.', '.QQQQ.', '..QQ..'], pal: { F, w, Q, q } });
  const limbs = (sleeve, hand, pants, boot) => ({ sleeve, hand, pants, boot });
  const SKIN = { S: '#e6c29a', s: '#b9946c', e: '#ffffff', E: '#20182a' };

  PL.SPRITE_SPECS = {
    // ======== Player classes ========
    warrior: {
      head: HEAD_HELM, torso: TORSO_ARMOR, weapon: 'greatsword',
      pal: { M: '#aab2be', m: '#6c7482', W: '#e6eaf0', d: '#4a505c', R: '#e0661c', r: '#9e3e0c', S: '#e6b88e', s: '#b9875e', e: '#ffffff', E: '#20182a', B: '#6a4424', b: '#e8c050' },
      limbs: limbs('#9aa2ae', '#7c8490', '#8a909c', '#6a4424')
    },
    mage: {
      head: HEAD_WIZARD, torso: TORSO_ROBE, torsoAbove: 12, weapon: 'staff', weaponPal: { B: '#6ad9ff' },
      pal: Object.assign({ A: '#2a3a8a', a: '#1a2458', L: '#4a6ac8', R: '#e0b040', H: '#e8e4d8', h: '#b8b0a0', B: '#7a3ab0', G: '#e0b040' }, SKIN),
      limbs: limbs('#2a3a8a', '#e6c29a', '#1a2458', '#4a2e16')
    },
    assassin: {
      head: HEAD_HOOD, headOver: [MASK_HOOD], torso: TORSO_LEATHER, weapon: 'dagger', backWeapon: 'dagger',
      weaponPal: { W: '#f0e8ff', M: '#c8b8e0', m: '#6a5a8a' },
      pal: { H: '#2a2a36', h: '#18181f', Y: '#40404e', d: '#0a0a10', S: '#caa883', s: '#9a7a58', e: '#e8c8ff', E: '#b04aff', A: '#2a2a36', a: '#18181f', L: '#40404e', B: '#5a2a6a', b: '#3a1a4a', G: '#c0c0d0' },
      limbs: limbs('#2a2a36', '#1e1e26', '#202028', '#141418')
    },
    archer: {
      head: HEAD_HOOD, torso: TORSO_LEATHER, weapon: 'bow', back: quiver('#d03030', '#e8e4d8', '#7a4e2a', '#5a3a1e'),
      pal: Object.assign({ H: '#3a6a2e', h: '#24461c', Y: '#4e8a3e', d: '#1a2a14', A: '#6a4a2a', a: '#4a3018', L: '#8a6a3e', B: '#a8723e', b: '#5a3a1e', G: '#c8a040' }, SKIN, { E: '#2a4a1a' }),
      limbs: limbs('#3a6a2e', '#e6c29a', '#4a3a26', '#5a3a1e')
    },
    necromancer: {
      head: HEAD_HOOD, headOver: [{ dx: 4, dy: 6, rows: ['.TTTT.', 'TdTTdT', '.TTTT.'] }], torso: TORSO_ROBE, torsoAbove: 12, weapon: 'skullStaff',
      back: { type: 'cape', color: '#241834', len: 8 },
      pal: { H: '#3a2a4e', h: '#22182e', Y: '#54406e', d: '#08050c', S: '#d8d4c8', s: '#a8a498', e: '#b0ffc0', E: '#6aff8a', T: '#ece6d4', A: '#3e2a5a', a: '#24183a', L: '#5a3e82', B: '#d8d0b8', G: '#6aff8a' },
      limbs: limbs('#3e2a5a', '#d8d4c8', '#24183a', '#0e0a14')
    },
    cleric: {
      head: HEAD_HOOD, headOver: [{ dx: 3, dy: -3, rows: ['.GGGGG.', 'G.....G', '.GGGGG.'] }], torso: TORSO_ROBE, torsoAbove: 12, weapon: 'staff',
      weaponPal: { B: '#ffe070', W: '#ffffff', g: '#e0b040', H: '#f0ece4', h: '#c8c0b0' },
      pal: Object.assign({ H: '#f0ece4', h: '#bdb5a6', Y: '#ffffff', d: '#7a7262', A: '#ece8e0', a: '#b8b0a0', L: '#ffffff', B: '#e0b040', G: '#ffd860' }, SKIN, { E: '#3a6ad0' }),
      limbs: limbs('#ece8e0', '#e6c29a', '#b8b0a0', '#a87a3a')
    },
    guardian: {
      head: HEAD_HELM, torso: TORSO_PLATE, weapon: 'sword', legScale: 1.05, legThick: 5, armThick: 4, hipSpread: 3,
      back: { type: 'cape', color: '#2a4a9a', len: 7 }, rest: { back: 1.25 },
      shield: {
        rows: ['.bBBBBb.', 'bWBBBBBb', 'bWBGGBBb', 'bBGGGGBb', 'bBBGGBBb', 'bBBGGBBb', '.bBBBBb.', '.bBBBBb.', '..bBBb..', '...bb...'],
        pal: { B: '#3a6ad0', b: '#c8ccd6', W: '#8ab0ff', G: '#e0b040' }
      },
      weaponPal: { W: '#eef2f6', M: '#b8c0cc', m: '#6c7482', G: '#e0b040', g: '#8a6a20' },
      pal: { M: '#b8c0cc', m: '#7a8290', W: '#eef2f6', d: '#3a404c', R: '#3a6ad0', r: '#24448a', S: '#e0b48a', s: '#b4845a', e: '#ffffff', E: '#20182a', B: '#4a3020', b: '#e0b040' },
      limbs: limbs('#a8b0bc', '#7c8490', '#7a8290', '#4a3020')
    },
    spearman: {
      head: HEAD_HELM, torso: TORSO_ARMOR, weapon: 'spear', frame: 76, legThick: 4, armThick: 3, hipSpread: 2,
      back: { type: 'cape', color: '#8a1e1e', len: 7 },
      pal: { M: '#c8903a', m: '#8a5a20', W: '#f0c870', d: '#4a3020', R: '#c02a2a', r: '#7a1a1a', S: '#e0b48a', s: '#b4845a', e: '#ffffff', E: '#20182a', B: '#4a3020', b: '#e0b040' },
      limbs: limbs('#b88434', '#c49060', '#7a2a1e', '#4a3020')
    },
    monk: {
      head: HEAD_BARE, headOver: [{ dx: 0, dy: 3, rows: ['.RRRRRRRRRRR', 'rR..........', 'r...........'] }], torso: TORSO_LEATHER, legThick: 3, armThick: 3,
      pal: { H: '#d9a878', h: '#a87a50', Y: '#f0c89a', S: '#d9a878', s: '#a87a50', e: '#ffffff', E: '#20182a', R: '#c82a2a', r: '#7a1a1a',
        A: '#e07a2a', a: '#a8501a', L: '#ff9a4a', B: '#8a3a12', b: '#2a1a10', G: '#2a1a10' },
      limbs: limbs('#d9a878', '#ece4d4', '#a8501a', '#c08a5a')
    },
    death_knight: {
      head: HEAD_HELM_CLOSED, headOver: [HORNS], torso: TORSO_PLATE, weapon: 'sword', legThick: 4, armThick: 3, hipSpread: 3,
      back: { type: 'cape', color: '#1a3a26', len: 6 },
      weaponPal: { W: '#c8ffd8', M: '#8ad8a0', m: '#3a7a50', G: '#6a5a7a', g: '#3a2e4a' },
      pal: { M: '#4a5058', m: '#2a2e36', W: '#6a727c', d: '#06080a', E: '#6aff8a', k: '#c8c0a8', R: '#2a6a3e', r: '#18402a', B: '#1a1e24', b: '#6aff8a' },
      limbs: limbs('#4a5058', '#2a2e36', '#363a42', '#1a1e24')
    },

    // ======== Normal enemies ========
    goblin_grunt: {
      head: HEAD_GOBLIN, torso: TORSO_RAGS, weapon: 'dagger', legScale: 0.64, legThick: 3,
      pal: { G: '#86b552', g: '#5e8a34', d: '#3e6022', e: '#ffd84a', E: '#c81e1e', T: '#f2ead0', C: '#7a5a36', c: '#57401f', k: '#c8a868' },
      limbs: limbs('#86b552', '#7aa64a', '#57401f', '#5e8a34')
    },
    skeleton_warrior: {
      head: HEAD_SKULL, torso: TORSO_RIBS, weapon: 'sword', armThick: 2, legThick: 2,
      weaponPal: { M: '#9a8a7a', m: '#5a4a3a', W: '#c8b8a8' },
      pal: { T: '#e8e2d0', t: '#a89e88', W: '#ffffff', d: '#2a2026', E: '#ff4030' },
      limbs: limbs('#e8e2d0', '#d0c8b4', '#e8e2d0', '#a89e88')
    },
    shadow_wolf: {
      kind: 'quad', body: WOLF_BODY, head: WOLF_HEAD, headOpen: WOLF_HEAD_OPEN, hitW: 26,
      pal: { A: '#3a3448', a: '#221e2e', L: '#5a5070', E: '#d04aff', T: '#e8e8f0', d: '#0e0c14' }
    },
    orc_brute: {
      head: HEAD_ORC, torso: TORSO_ORC, weapon: 'axe', legScale: 1.15, legThick: 5, armThick: 4, hipSpread: 3,
      pal: { S: '#6a9a4a', s: '#4a7232', L: '#86b45e', H: '#2a1e10', d: '#2e4a1e', e: '#ffd040', E: '#c82020', T: '#f0e8d0', B: '#5a3a1e', b: '#3a2410', G: '#a8a8b0', c: '#5a4024', C: '#7a5a34' },
      limbs: limbs('#6a9a4a', '#5a8a3e', '#5a4024', '#3a2410')
    },
    bandit_rogue: {
      head: HEAD_BARE, headOver: [MASK_BARE], torso: TORSO_LEATHER, weapon: 'dagger',
      pal: { H: '#8a2a2a', h: '#5a1a1a', Y: '#a83a3a', S: '#caa883', s: '#9a7a58', e: '#ffffff', E: '#2a1a10', B: '#3a2a2a', A: '#5a3a2a', a: '#3a2418', L: '#7a5a3a', b: '#1a100a', G: '#c8a040' },
      limbs: limbs('#7a5a3a', '#caa883', '#3a2a20', '#2a1a10')
    },
    slime: { kind: 'blob', hitW: 16, pal: { A: '#5ad972', a: '#2a9a44', L: '#aef5bb', d: '#1a6e2e', E: '#0e2a14' } },
    dark_acolyte: {
      head: HEAD_HOOD, torso: TORSO_ROBE, torsoAbove: 12, weapon: 'staff', weaponPal: { B: '#a94fff' },
      pal: { H: '#2a1e3a', h: '#180e24', Y: '#3e2c56', d: '#0a0612', S: '#c9a98a', s: '#9a7a5e', e: '#e8c8ff', E: '#a94fff', A: '#2a1e3a', a: '#180e24', L: '#3e2c56', B: '#a94fff', G: '#8a6a3a' },
      limbs: limbs('#2a1e3a', '#c9a98a', '#180e24', '#0e0a14')
    },
    goblin_archer: {
      head: HEAD_GOBLIN, torso: TORSO_RAGS, weapon: 'bow', legScale: 0.64, legThick: 3, back: quiver('#c7a22a', '#e8e4d8', '#5a3e22', '#3a2814'),
      pal: { G: '#86b552', g: '#5e8a34', d: '#3e6022', e: '#ffd84a', E: '#c81e1e', T: '#f2ead0', C: '#4a5a2a', c: '#2e3a18', k: '#c8a868' },
      limbs: limbs('#86b552', '#7aa64a', '#2e3a18', '#5e8a34')
    },
    skeleton_mage: {
      head: HEAD_HOOD, torso: TORSO_ROBE, torsoAbove: 12, weapon: 'staff', weaponPal: { B: '#6ad9ff', H: '#a89e88', h: '#7a705e' },
      pal: { H: '#2a3a5a', h: '#182438', Y: '#3a4e74', d: '#0a0e18', S: '#e8e2d0', s: '#a89e88', e: '#6ad9ff', E: '#6ad9ff', A: '#2a3a5a', a: '#182438', L: '#3a4e74', B: '#6ad9ff', G: '#a89e88' },
      limbs: limbs('#2a3a5a', '#e8e2d0', '#182438', '#a89e88')
    },
    harpy: {
      head: HEAD_BARE, headOver: [LONG_HAIR], torso: TORSO_LEATHER, legThick: 3,
      back: { type: 'wings', color: '#8a3a4a', light: '#e8d070' },
      pal: { H: '#7a2e3a', h: '#4a1420', Y: '#a8485a', S: '#e0cfa0', s: '#b0a070', e: '#ffe060', E: '#3a1a10', A: '#8a3a4a', a: '#5a1e2a', L: '#a85a6a', B: '#e8d070', b: '#a89040', G: '#e8d070' },
      limbs: limbs('#8a3a4a', '#e0cfa0', '#e0cfa0', '#e8b030')
    },

    // ======== New normal enemies ========
    zombie: {
      head: HEAD_ZOMBIE, torso: TORSO_TORN, rest: { front: 1.45, back: 1.35 },
      pal: { H: '#3a2e1e', h: '#241c10', S: '#7aa86a', s: '#4e7a44', d: '#2a3a20', e: '#ffffff', E: '#ffd84a', T: '#d8d0a0', C: '#4a6a9a', c: '#2e4468', L: '#6a8aba', B: '#4a3420', b: '#2e2010', P: '#5a4a3a', p: '#3a2e22' },
      limbs: limbs('#4a6a9a', '#7aa86a', '#4a3e30', '#2e2418')
    },
    mummy: {
      head: HEAD_MUMMY, torso: TORSO_MUMMY, rest: { front: 1.5, back: 1.4 },
      pal: { W: '#d8ccaa', w: '#a8987a', d: '#7a6a50', E: '#ffe040' },
      limbs: limbs('#cfc2a0', '#b8aa88', '#c4b694', '#9a8a6c')
    },
    dark_imp: {
      head: HEAD_IMP, torso: TORSO_IMP, legScale: 0.64, legThick: 3, armThick: 2,
      back: { type: 'wings', color: '#5a1a2a', light: '#c03a3a' },
      pal: { R: '#c03a3a', r: '#7a1e22', L: '#e05a4a', k: '#2a1a1a', d: '#4a0e10', e: '#ffe060', E: '#ff2020', T: '#fff0d0', B: '#3a2a1a', b: '#241a10' },
      limbs: limbs('#c03a3a', '#a83030', '#a83030', '#2a1a1a')
    },
    mushroom_man: {
      head: HEAD_MUSHROOM, torso: TORSO_STALK, legScale: 0.64, legThick: 3, armThick: 2,
      pal: { R: '#d83a3a', r: '#8a1e22', W: '#fff4e8', S: '#e8dcc0', s: '#b0a080', L: '#fff8ea', e: '#ffffff', E: '#2a1a10', d: '#6a4a30' },
      limbs: limbs('#e8dcc0', '#d0c4a8', '#d0c4a8', '#a08a68')
    },
    ice_slime: { kind: 'blob', hitW: 16, pal: { A: '#6ac8f0', a: '#3a8ac0', L: '#e0f8ff', d: '#2a6a9a', E: '#0e2a3a' }, glow: { r: 26, i: 0.12, color: '#8ad8ff' } },
    lava_slime: { kind: 'blob', hitW: 16, pal: { A: '#ff7a1a', a: '#c83a0a', L: '#ffe060', d: '#8a1a04', E: '#2a0a04' }, glow: { r: 36, i: 0.22 } },
    cave_bat: { kind: 'bat', frame: 40, hitW: 18, pal: { M: '#4a3a5a', a: '#2a1e34', A: '#6a5070', L: '#8a7088', E: '#ff3030', T: '#ffffff' } },
    demon_eye: { kind: 'eye', frame: 40, hitW: 16, pal: { W: '#f4ece0', w: '#c8b8a8', r: '#c02a3a', I: '#3a8ad0', d: '#0a0a14' } },
    skeleton_archer: {
      head: HEAD_SKULL, torso: TORSO_RIBS, weapon: 'bow', armThick: 2, legThick: 2, back: quiver('#c8b8a0', '#e8e2d0', '#4a3a2a', '#2e2418'),
      weaponPal: { h: '#5a4a3a', H: '#8a7a6a', w: '#e8e2d0' },
      pal: { T: '#e8e2d0', t: '#a89e88', W: '#ffffff', d: '#2a2026', E: '#ff4030' },
      limbs: limbs('#e8e2d0', '#d0c8b4', '#e8e2d0', '#a89e88')
    },
    // ======== Elites ========
    elite_orc_berserker: {
      head: HEAD_ORC, headOver: [BERSERK_HELM], torso: TORSO_ORC, weapon: 'greataxe', legScale: 1.25, legThick: 5, armThick: 5, hipSpread: 3,
      pal: { S: '#5a8a3e', s: '#3e6428', L: '#76a452', H: '#1a1208', d: '#243c16', e: '#ffd040', E: '#ff2020', T: '#f0e8d0', B: '#8a2a1a', b: '#5a1a0e', G: '#c8c8d0', c: '#4a3420', C: '#6a4a2c', M: '#8a8e98', m: '#5a5e68', W: '#c8ccd6', k: '#e8dcc0' },
      limbs: limbs('#5a8a3e', '#4a7a32', '#4a3420', '#2a1a0e')
    },
    elite_dark_knight: {
      head: HEAD_HELM_CLOSED, headOver: [HORNS], torso: TORSO_PLATE, weapon: 'greatsword', legScale: 1.15, legThick: 5, armThick: 4, hipSpread: 3,
      back: { type: 'cape', color: '#3e1854', len: 6 },
      weaponPal: { W: '#9a8ab0', M: '#6a6080', m: '#3a3450', G: '#8a2fd0', g: '#4a1a70' },
      pal: { M: '#3a3440', m: '#221e28', W: '#5a5266', d: '#0a080e', E: '#d04aff', k: '#4a3a5a', R: '#6a2a8a', r: '#3e1854', B: '#1a1420', b: '#8a2fd0' },
      limbs: limbs('#3a3440', '#221e28', '#2e2a36', '#1a1620')
    },
    elite_shadow_assassin: {
      head: HEAD_HOOD, headOver: [MASK_HOOD], torso: TORSO_LEATHER, weapon: 'dagger', backWeapon: 'dagger',
      weaponPal: { W: '#ffb0ff', M: '#d070ff', m: '#7a2aa8' },
      pal: { H: '#1e1426', h: '#0e0814', Y: '#2e2038', d: '#05030a', S: '#5a4a6a', s: '#3a2e4a', e: '#ff7aff', E: '#ff2aff', A: '#1e1426', a: '#0e0814', L: '#2e2038', B: '#6a1a8a', b: '#3a0e4a', G: '#d02fff' },
      limbs: limbs('#1e1426', '#0e0814', '#140c1c', '#0a0610')
    },
    elite_flame_shaman: {
      head: HEAD_HOOD, headOver: [FEATHERS], torso: TORSO_ROBE, torsoAbove: 12, weapon: 'staff', weaponPal: { B: '#ff6a1a' },
      pal: { H: '#8a2a18', h: '#5a1a0c', Y: '#b84a2a', d: '#2a0a04', S: '#c9a98a', s: '#9a7a5e', e: '#ffe060', E: '#ff6a1a', R: '#ff8a2a', r: '#d84a1a', G: '#e0b040', A: '#8a2a18', a: '#5a1a0c', L: '#b84a2a', B: '#ff8a2a' },
      limbs: limbs('#8a2a18', '#c9a98a', '#5a1a0c', '#2a0a04')
    },
    elite_frost_archer: {
      head: HEAD_HOOD, torso: TORSO_LEATHER, weapon: 'bow', back: quiver('#8dd9ff', '#ffffff', '#4a6a80', '#2a4a60'),
      weaponPal: { h: '#4a6a80', H: '#8dd9ff', G: '#ffffff', w: '#e8f8ff' },
      pal: { H: '#8aaac4', h: '#5a7a96', Y: '#e8f4ff', d: '#2a4a60', S: '#e8c8a8', s: '#b89878', e: '#ffffff', E: '#3a8ad0', A: '#2a4a6a', a: '#182e44', L: '#3e6a92', B: '#d8e8f0', b: '#a8c0d0', G: '#8dd9ff' },
      limbs: limbs('#2a4a6a', '#cfe0ea', '#182e44', '#d8e8f0')
    },

    elite_necromancer: {
      head: HEAD_HOOD, torso: TORSO_ROBE, torsoAbove: 12, weapon: 'staff', weaponPal: { B: '#6aff8a', H: '#e8e2d0', h: '#a89e88' },
      back: { type: 'cape', color: '#1a2a1e', len: 6 },
      pal: { H: '#1e2a22', h: '#0e1610', Y: '#2e4234', d: '#040806', S: '#d8d4c4', s: '#a09c8c', e: '#b0ffc0', E: '#6aff8a', A: '#1e2a22', a: '#0e1610', L: '#2e4234', B: '#6aff8a', G: '#e8e2d0' },
      limbs: limbs('#1e2a22', '#d8d4c4', '#0e1610', '#080c0a')
    },
    elite_pharaoh: {
      head: HEAD_MUMMY, headOver: [NEMES], torso: TORSO_PHARAOH, weapon: 'axe', legScale: 1.1, legThick: 4, armThick: 3, hipSpread: 3,
      weaponPal: { M: '#e0b040', m: '#8a6a20', W: '#fff0a0' },
      pal: { W: '#d8ccaa', w: '#a8987a', d: '#7a6a50', E: '#40e0ff', G: '#e0b040', g: '#8a6a20', B: '#2a4aa0', R: '#c02040' },
      limbs: limbs('#cfc2a0', '#b8aa88', '#c4b694', '#e0b040')
    },

    // ======== Bosses (authored at 1x, displayed at 2x) ========
    bone_king: {
      head: HEAD_SKULL, headOver: [CROWN], torso: TORSO_PLATE, weapon: 'greatsword', legScale: 1.1, legThick: 3, armThick: 3, pixelScale: 2,
      back: { type: 'cape', color: '#6a1a2a', len: 8 },
      weaponPal: { W: '#fff4e0', M: '#e8dcc0', m: '#a89e88', G: '#e0b040', g: '#8a6a20' },
      pal: { T: '#f0eadc', t: '#b0a690', W: '#fff4c8', d: '#2a1a20', E: '#ff3020', G: '#e0b040', R: '#c02040', M: '#c8a040', m: '#8a6a20', r: '#3a1854', B: '#2a1a10', b: '#e0b040' },
      limbs: limbs('#f0eadc', '#d8d0bc', '#f0eadc', '#c8a040')
    },
    fire_golem: {
      head: HEAD_GOLEM, torso: TORSO_ROCK, armThick: 6, legThick: 6, hipSpread: 4, armLen: 9, pixelScale: 2,
      glow: { r: 70, i: 0.28 },
      pal: { A: '#6e5648', a: '#3e2e26', L: '#9a7c64', R: '#ff8a1a', E: '#fff060' },
      limbs: limbs('#6e5648', '#52402e', '#52402e', '#3e2e26')
    },
    shadow_queen: {
      head: HEAD_BARE, headOver: [LONG_HAIR, CROWN], torso: TORSO_ROBE, torsoAbove: 12, weapon: 'dagger', backWeapon: 'dagger', pixelScale: 2,
      back: { type: 'cape', color: '#2a0e44', len: 10 },
      weaponPal: { W: '#ffb0ff', M: '#d070ff', m: '#7a2aa8', G: '#c8a0ff' },
      pal: { H: '#2a0e44', h: '#14061e', Y: '#4a1e6a', S: '#ece0ee', s: '#bca8c4', e: '#ff6aff', E: '#ff2aff', G: '#c8a0ff', R: '#ff2aff', A: '#3a1a5a', a: '#1e0c34', L: '#5a2e86', B: '#d02fff' },
      limbs: limbs('#3a1a5a', '#ece0ee', '#1e0c34', '#0a0614')
    },
    ancient_dragon: {
      kind: 'dragon', frame: 80, pixelScale: 2, hitW: 64, hitH: 60, head: DRAGON_HEAD, headOpen: DRAGON_HEAD_OPEN,
      pal: { A: '#8a2a2a', L: '#b84a3a', B: '#e0a050', M: '#a83a2a', h: '#e8d8b0', a: '#5a1414', E: '#ffe040', T: '#ffffff', d: '#2a0a0a', O: '#ff8a2a' }
    },
    fallen_paladin: {
      head: HEAD_HELM_CLOSED, headOver: [HORNS], torso: TORSO_PLATE, weapon: 'greatsword', legScale: 1.1, legThick: 4, armThick: 4, pixelScale: 2,
      back: { type: 'cape', color: '#3a1a4a', len: 9 },
      weaponPal: { W: '#e0c8ff', M: '#a888d8', m: '#5a3a8a', G: '#c8a040' },
      pal: { M: '#8a8e9c', m: '#5a5e6a', W: '#c8ccd6', d: '#1a1420', E: '#c84aff', k: '#3a2a4a', R: '#4a2a6a', r: '#2a1440', B: '#3a2a1e', b: '#c8a040' },
      limbs: limbs('#8a8e9c', '#5a5e6a', '#6a6e7a', '#3a3e48')
    },

    ancient_bear: {
      kind: 'bear', frame: 100, pixelScale: 2, hitW: 92, hitH: 74,
      pal: { W: '#eef1f2', L: '#ffffff', S: '#c4ced6', D: '#93a2ae', K: '#4a4a52', N: '#26262e', E: '#16161c', C: '#b89a92', M: '#6a2232', T: '#f4ecd8', H: '#6e5034', h: '#9aa0a8' }
    },

    // ======== Story campaign (2.1): villagers of Tikhiy Brod, Rik, forest wolves ========
    rik: {
      head: HEAD_HOOD, torso: TORSO_ROBE, torsoAbove: 12, weapon: 'staff',
      weaponPal: { B: '#8a5a30', W: '#a8723e', g: '#5a3a1e', H: '#8a5a30', h: '#6a4424' },
      back: { type: 'grid', dx: -5, dy: -1, rows: ['.bbbb.', 'bBBBBb', 'bBkkBb', 'bBBBBb', 'bBBBBb', '.bbbb.'], pal: { B: '#7a5a34', b: '#4a3420', k: '#c8a040' } },
      pal: Object.assign({ H: '#6a5a44', h: '#463a2a', Y: '#84725a', d: '#2a2218', A: '#6a5a44', a: '#463a2a', L: '#84725a', B: '#5a4a36', G: '#8a6a3a' }, SKIN, { S: '#d8b088' }),
      limbs: limbs('#6a5a44', '#d8b088', '#4a3a2a', '#3a2a1a')
    },
    mirra: {
      head: HEAD_BARE, headOver: [{ dx: 0, dy: 0, rows: ['..hHh.', '.hHHHh', '..hh..'] }], torso: TORSO_ROBE, torsoAbove: 12,
      pal: Object.assign({ H: '#8a8478', h: '#5e584e', Y: '#aaa498', A: '#5a3a5a', a: '#3a223a', L: '#7a527a', B: '#e8e0cc', G: '#c8a040' }, SKIN),
      limbs: limbs('#5a3a5a', '#e6c29a', '#3a223a', '#3a2418')
    },
    torvald: {
      head: HEAD_BARE, headOver: [{ dx: 5, dy: 8, rows: ['hHHHHHH', '.hHHHHh', '..hHHh.', '...hh..'] }], torso: TORSO_LEATHER, weapon: 'axe',
      legThick: 4, armThick: 4, hipSpread: 3,
      weaponPal: { M: '#8a8e98', W: '#c8ccd4', m: '#5a5e68' },
      pal: Object.assign({ H: '#9a9a9a', h: '#6a6a6a', Y: '#bcbcbc', A: '#5a4030', a: '#3a2818', L: '#7a5a40', B: '#2a2a2a', b: '#1a1a1a', G: '#a8a8b0' }, SKIN, { S: '#d8a880', s: '#a8784e' }),
      limbs: limbs('#8a5a3a', '#d8a880', '#3a3a42', '#2a1a10')
    },
    ilva: {
      head: HEAD_BARE, headOver: [LONG_HAIR], torso: TORSO_ROBE, torsoAbove: 12,
      pal: Object.assign({ H: '#c86a2a', h: '#8a441a', Y: '#e88a4a', A: '#2a6a6a', a: '#1a4444', L: '#3a8a88', B: '#e8e0c8', G: '#c8a040' }, SKIN),
      limbs: limbs('#2a6a6a', '#e6c29a', '#1a4444', '#4a3020')
    },
    danika: {
      head: HEAD_HOOD, torso: TORSO_LEATHER, weapon: 'bow', back: quiver('#e8e4d8', '#c8a040', '#6a4a2a', '#4a3018'),
      pal: Object.assign({ H: '#6a4a2a', h: '#4a3018', Y: '#8a6a3e', d: '#2a1a0e', A: '#4a6a3a', a: '#2e4a24', L: '#6a8a52', B: '#8a5a30', b: '#4a3018', G: '#c8a040' }, SKIN, { E: '#3a5a2a' }),
      limbs: limbs('#4a6a3a', '#e6c29a', '#5a4a30', '#3a2a18')
    },
    oggi: {
      head: HEAD_BARE, torso: TORSO_LEATHER, legThick: 4, armThick: 4, hipSpread: 3,
      pal: Object.assign({ H: '#a85a2a', h: '#7a3a1a', Y: '#c87a4a', A: '#f0ece0', a: '#c8c0b0', L: '#ffffff', B: '#8a5a30', b: '#5a3a1e', G: '#c8a040' }, SKIN, { S: '#f0c8a0' }),
      limbs: limbs('#c87a4a', '#f0c8a0', '#5a4a3a', '#3a2a1a')
    },
    tim: {
      head: HEAD_BARE, torso: TORSO_LEATHER, legScale: 0.64, legThick: 3,
      pal: Object.assign({ H: '#e0b040', h: '#a87a20', Y: '#f8d870', A: '#3a6ab0', a: '#24447a', L: '#5a8ad0', B: '#8a5a30', b: '#5a3a1e', G: '#c8a040' }, SKIN),
      limbs: limbs('#3a6ab0', '#e6c29a', '#6a5a3a', '#4a3020')
    },
    // Edgar Vale: tall and thin, grey hair, lens glasses, dark-blue travel cloak with brass clasps, a brass surveyor's rod
    vale: {
      head: HEAD_BARE, headOver: [{ dx: 6, dy: 7, rows: ['GqGqG', '.GkG.'] }], torso: TORSO_ROBE, torsoAbove: 12, weapon: 'staff', legScale: 1.12,
      weaponPal: { B: '#c8a040', W: '#ffe9a0', g: '#8a6a20', H: '#c8a040', h: '#8a6a20' },
      back: { type: 'cape', color: '#1a2448', len: 9 },
      pal: Object.assign({ H: '#b8b8c0', h: '#888890', Y: '#d8d8e0', A: '#24305e', a: '#141c3e', L: '#34447a', B: '#1a2448', G: '#d8a83a', k: '#2a2a2a', q: '#d8f0ff' }, SKIN, { S: '#e0c4a4', s: '#b49474', E: '#2a3a5a' }),
      limbs: limbs('#24305e', '#e0c4a4', '#1a1e34', '#2a1a10')
    },
    bram: {
      head: HEAD_BARE, headOver: [{ dx: 1, dy: 0, rows: ['..CCCCCC..', '.CCCCCCCCO', 'CCCCCCCCCO'] }, { dx: 5, dy: 8, rows: ['hHHHHh', '.hHHh.'] }], torso: TORSO_LEATHER, weapon: 'axe',
      legThick: 4, armThick: 4,
      weaponPal: { M: '#8a8e98', W: '#c8ccd4', m: '#5a5e68' },
      pal: Object.assign({ H: '#4a3020', h: '#2a1a10', Y: '#6a4830', C: '#7a5a34', O: '#ffd04a', A: '#6a5a44', a: '#463a2a', L: '#84725a', B: '#3a2a1a', b: '#2a1a10', G: '#a8a8b0' }, SKIN, { S: '#c8a080', s: '#9a7458' }),
      limbs: limbs('#6a5a44', '#c8a080', '#4a3e30', '#2a1a10')
    },
    // Vale's Mechanical Guardian (2.1 mini-boss): a brass-and-steel construct with blue rift-light in its seams
    vale_guardian: {
      head: HEAD_GOLEM, torso: TORSO_ROCK, armThick: 6, legThick: 6, hipSpread: 4, armLen: 9, pixelScale: 2,
      glow: { r: 60, i: 0.22 },
      pal: { A: '#a8843a', a: '#5e4a20', L: '#e0c070', R: '#6ad9ff', E: '#c8f4ff' },
      limbs: limbs('#8a8e98', '#5e626a', '#6a6e78', '#4a4e56')
    },
    // Taiga hunters (2.1): old Ulf in a fur hood with a boar spear, and Saima the tracker
    ulf: {
      head: HEAD_HOOD, headOver: [{ dx: 5, dy: 8, rows: ['hHHHHh', '.hHHh.', '..hh..'] }], torso: TORSO_LEATHER, weapon: 'spear', legThick: 4, armThick: 4,
      pal: Object.assign({ H: '#8a6a4a', h: '#5a4430', Y: '#c8b49a', d: '#2a1e14', A: '#7a5a3a', a: '#4a3420', L: '#a8845a', B: '#e8e0d0', b: '#5a4430', G: '#c8a040' }, SKIN, { S: '#d0a07a', s: '#a07450' }),
      limbs: limbs('#7a5a3a', '#d0a07a', '#4a3e30', '#3a2a1a')
    },
    saima: {
      head: HEAD_HOOD, torso: TORSO_LEATHER, weapon: 'bow', back: quiver('#e8e4d8', '#8a8e98', '#5a4430', '#3a2a1a'),
      pal: Object.assign({ H: '#e8e0d0', h: '#b8ae9c', Y: '#ffffff', d: '#4a4038', A: '#5a6a7a', a: '#3a4652', L: '#7a8a9a', B: '#8a5a30', b: '#4a3018', G: '#c8a040' }, SKIN),
      limbs: limbs('#5a6a7a', '#e6c29a', '#4a4038', '#3a2a1a')
    },
    forest_wolf: {
      kind: 'quad', body: WOLF_BODY, head: WOLF_HEAD, headOpen: WOLF_HEAD_OPEN, hitW: 26,
      pal: { A: '#7a7670', a: '#4e4a46', L: '#a8a49c', E: '#ffc83a', T: '#f0ece0', d: '#1e1c1a' }
    },
    pack_leader: {
      kind: 'quad', body: WOLF_BODY, head: WOLF_HEAD, headOpen: WOLF_HEAD_OPEN, hitW: 44, pixelScale: 2,
      pal: { A: '#4e4a48', a: '#2e2a28', L: '#8a8680', E: '#ff9a2a', T: '#f0ece0', d: '#0e0c0a' }
    },

    // ======== Duel rivals ========
    rival_captain: {
      head: HEAD_HELM, torso: TORSO_ARMOR, weapon: 'sword', back: { type: 'cape', color: '#2a4a9a', len: 6 },
      pal: { M: '#b8c0cc', m: '#7a8290', W: '#eef2f6', d: '#4a505c', R: '#3a6ad0', r: '#24407a', S: '#e0b48a', s: '#b4845a', e: '#ffffff', E: '#20182a', B: '#4a3020', b: '#e8c050' },
      limbs: limbs('#a8b0bc', '#7c8490', '#2a3a6a', '#4a3020')
    },
    rival_mystic: {
      head: HEAD_HOOD, torso: TORSO_ROBE, torsoAbove: 12, weapon: 'staff', weaponPal: { B: '#ff7aff' },
      pal: { H: '#4a2a6a', h: '#2a1440', Y: '#6a3e8e', d: '#12081e', S: '#d9b99a', s: '#aa8a6a', e: '#ffffff', E: '#ff7aff', A: '#4a2a6a', a: '#2a1440', L: '#6a3e8e', B: '#e0b040', G: '#e0b040' },
      limbs: limbs('#4a2a6a', '#d9b99a', '#2a1440', '#1a0e28')
    },
    rival_blade: {
      head: HEAD_BARE, headOver: [MASK_BARE], torso: TORSO_LEATHER, weapon: 'dagger', backWeapon: 'dagger',
      pal: { H: '#d8c080', h: '#a89050', Y: '#f0dca0', B: '#6a2a1a', S: '#b08860', s: '#8a6a44', e: '#ffffff', E: '#2a1a10', A: '#c8a868', a: '#9a7e48', L: '#e0c888', b: '#4a1a10', G: '#e0b040' },
      limbs: limbs('#c8a868', '#b08860', '#6a5a3a', '#4a3a20')
    },
    rival_guardian: {
      head: HEAD_HELM_CLOSED, torso: TORSO_PLATE, weapon: 'axe', legScale: 1.15, legThick: 5, armThick: 4, hipSpread: 3,
      pal: { M: '#aab4c0', m: '#6c7482', W: '#e6eaf0', d: '#1a1e24', E: '#6ad9ff', R: '#2a7a8a', r: '#1a4a5a', B: '#3a3a3a', b: '#6ad9ff' },
      limbs: limbs('#aab4c0', '#6c7482', '#5a626e', '#3a3e48')
    }
  };
})();
