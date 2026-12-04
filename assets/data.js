/* 生而为谁 — 内容层
 * 所有文案、数值、场景都在这里。改内容不需要碰引擎。
 * 文案规范见 docs/游戏设定.md 第十二节：
 *   正文 ≤35 字 / 选项 ≤10 字 / 结果 ≤15 字 / 感叹号 0 个 / 每段 ≥1 个具体物件
 */

const DATA = {
  meta: {
    title: '生而为谁',
    latin: 'BORN AS WHOM',
    version: 'v0.2',
    date: '2026.12',
    ages: '15+',
  },

  /* ── 属性 ─────────────────────────────────────── */
  attrs: [
    { k: 'int', label: '智力', abbr: 'INT', q: '我能不能学会' },
    { k: 'con', label: '体质', abbr: 'CON', q: '我能不能扛住' },
    { k: 'cha', label: '魅力', abbr: 'CHA', q: '别人愿不愿意帮我' },
  ],
  resources: [
    { k: 'wealth', label: '经济', abbr: 'ECO' },
    { k: 'health', label: '健康', abbr: 'HLT' },
    { k: 'bond', label: '羁绊', abbr: 'BND' },
  ],

  /* 经济不做绝对金额：只给一个相对量词 */
  wealthBands: [
    { max: 20, text: '这个月的账还没平' },
    { max: 35, text: '够吃够住，没有余钱' },
    { max: 50, text: '够付房租，不够看病' },
    { max: 65, text: '能存下一点' },
    { max: 80, text: '可以负担一次意外' },
    { max: 101, text: '可以替别人兜底' },
  ],

  /* ── 抽签第一层：地区 ─────────────────────────── */
  regions: [
    {
      id: 'in', name: '印度', share: 17, gdp: 10000, le: { m: 70, f: 73 }, urban: 0.36,
      place: {
        city: ['孟买的一间公寓', '德里的一条巷子', '班加罗尔的新楼盘'],
        town: ['恒河平原上的村子', '拉贾斯坦邦的村子', '喀拉拉邦的镇子'],
      },
      names: {
        f: ['普里娅', '安贾莉', '米拉', '拉克希米'],
        m: ['阿米特', '拉杰什', '维克拉姆', '苏雷什'],
      },
    },
    {
      id: 'cn', name: '中国', share: 9, gdp: 26000, le: { m: 76, f: 81 }, urban: 0.67,
      place: {
        city: ['长江边的一座城市', '北方的一座省会城市', '南方的沿海城市'],
        town: ['湘西的一个镇子', '华北平原上的村子', '川东的一个场镇'],
      },
      names: {
        f: ['林知夏', '陈慧', '周敏', '王秀兰'],
        m: ['周明', '李伟', '陈建国', '吴海生'],
      },
    },
    {
      id: 'ng', name: '尼日利亚', share: 6, gdp: 6000, le: { m: 54, f: 56 }, urban: 0.55,
      place: {
        city: ['拉各斯的一间租屋', '阿布贾的城郊', '哈科特港的工棚'],
        town: ['尼日尔河边的一个村子', '高原州的一个村子'],
      },
      names: {
        f: ['恩戈齐', '阿玛卡', '福拉凯'],
        m: ['奇马', '阿德', '塔约'],
      },
    },
    {
      id: 'us', name: '美国', share: 1.7, gdp: 82000, le: { m: 76, f: 81 }, urban: 0.83,
      place: {
        city: ['俄亥俄州的一座小城', '得克萨斯州的城郊', '加州的公寓楼'],
        town: ['中西部的一个镇子', '阿巴拉契亚山里的镇子'],
      },
      names: {
        f: ['艾米丽·卡特', '杰西卡·布朗', '汉娜·米勒'],
        m: ['迈克尔·布朗', '泰勒·里德', '大卫·沃克'],
      },
    },
    {
      id: 'ru', name: '俄罗斯', share: 1.2, gdp: 30000, le: { m: 68, f: 78 }, urban: 0.75,
      place: {
        city: ['莫斯科的城外小区', '新西伯利亚的一座楼', '叶卡捷琳堡的旧楼'],
        town: ['西伯利亚的一个镇子', '伏尔加河边的一个村子'],
      },
      names: {
        f: ['安娜·彼得罗娃', '叶莲娜·索科洛娃', '奥莉加·伊万诺娃'],
        m: ['德米特里', '弗拉基米尔', '伊戈尔·库兹涅佐夫'],
      },
    },
  ],

  /* ── 抽签第二层：家庭 ─────────────────────────── */
  classes: [
    {
      id: 'poor', name: '赤贫', weight: 25, idx: 1,
      desc: '家里没有存款，收入全靠当天有没有活干。',
      mod: { int: -8, con: -3, cha: -8, health: -6, bond: -5, wealth: 6 },
    },
    {
      id: 'low', name: '温饱', weight: 30, idx: 2,
      desc: '能吃饱，能上学，但一次意外就会掏空家里。',
      mod: { int: -3, con: -1, cha: -3, health: -2, bond: -1, wealth: 20 },
    },
    {
      id: 'mid', name: '小康', weight: 25, idx: 3,
      desc: '父母都有工作，家里有一套房。',
      mod: { int: 3, con: 1, cha: 3, health: 2, bond: 2, wealth: 33 },
    },
    {
      id: 'upper', name: '中产', weight: 15, idx: 4,
      desc: '从小补课、学乐器，父母的电话簿比你的课本有用。',
      mod: { int: 8, con: 2, cha: 8, health: 5, bond: 5, wealth: 46 },
    },
    {
      id: 'rich', name: '富裕', weight: 5, idx: 5,
      desc: '你出生时，家里的名字已经出现在某些名单上。',
      mod: { int: 12, con: 3, cha: 12, health: 8, bond: 6, wealth: 62 },
    },
  ],

  structures: [
    { id: 'full', name: '双亲完整', desc: '两个人都姓你的姓。' },
    { id: 'single', name: '单亲', desc: '家里只有一个人签名。' },
    { id: 'grand', name: '隔代抚养', desc: '叫你吃饭的声音比父母老。' },
    { id: 'blend', name: '重组家庭', desc: '饭桌上有一个不常说话的成年人。' },
    { id: 'inst', name: '机构抚养', desc: '你的名字写在册子上，不写在墙上。' },
  ],

  secrets: [
    { name: '欠着一笔钱', e: { wealth: -8 }, line: '欠着一笔钱' },
    { name: '有一个人从来不提', e: { bond: -6 }, line: '有一个人从来不提' },
    { name: '一笔有条件的钱', e: { wealth: 10 }, line: '出生时留下了一笔钱，条件是别去找他' },
    { name: '七岁前搬过四次家', e: { bond: -4 }, line: '七岁前搬过四次家' },
  ],

  /* ── 时间结构 ─────────────────────────────────── */
  stages: [
    { id: 'child', name: '童年', from: 5, to: 12, draw: 2, quote: '你开始记事。世界比你以为的大，也比你以为的窄。' },
    { id: 'teen', name: '少年', from: 13, to: 18, draw: 3, quote: '你开始知道自己站在哪一级台阶上。' },
    { id: 'youth', name: '青年', from: 19, to: 30, draw: 3, quote: '轮到你选了。你以为选择很多。' },
    { id: 'mid', name: '中年', from: 31, to: 55, draw: 2, quote: '你成了别人的依靠，也发现自己没有依靠。' },
    { id: 'late', name: '晚年', from: 56, to: 0, draw: 2, quote: '时间开始变慢，也开始变少。' },
  ],

  /* ── 场景池（16 个，一局抽 12）───────────────── */
  scenes: [
    /* 童年：池 3 抽 2 */
    {
      id: 'c_memory', stage: 'child', key: false,
      text: '屋里有一盏四十瓦的灯泡。你记得的不是光。',
      opts: [
        { t: '躲在门后听', e: { int: 4, bond: -4 }, r: '你学会先听，再开口。', not: '你没有躲在门后' },
        { t: '有人喂你', e: { bond: 6, health: 2 }, r: '碗是热的，手也是。', not: '那碗饭是别人吃的' },
        { t: '一个人待着', e: { int: 7, bond: -7 }, r: '你把墙上的裂纹数了一遍又一遍。', not: '你没有一个人待着' },
      ],
    },
    {
      id: 'c_school', stage: 'child', key: false,
      text: '报名那天要交一张照片。家里翻遍了抽屉。',
      opts: [
        { t: '走远路上学', e: { con: 7, int: -3 }, r: '路很长，你在路上长个子。', not: '你没有走那条远路' },
        { t: '交借读费', e: { int: 7, wealth: -9 }, r: '钱交了，你坐进了第一排。', not: '那笔钱没有交上去' },
        { t: '再等一年', e: { wealth: 3, int: -5 }, r: '第二年你才背上书包。', not: '你没有等那一年' },
      ],
    },
    {
      id: 'c_rain', stage: 'child', key: false,
      text: '雨从瓦缝里漏下来，盆和桶都摆好了。',
      opts: [
        { t: '帮着往外舀水', e: { con: 5, bond: 4 }, r: '天亮了，水也退了。', not: '舀水的不是你' },
        { t: '站在干的地方', e: { int: 5, bond: -5 }, r: '你记住了大人在水里走的样子。', not: '你没有站在干的地方' },
      ],
    },

    /* 少年：池 4 抽 3 */
    {
      id: 'a_zhongkao', stage: 'teen', key: true, at: 0.30,
      text: '分数条折成四折，塞在书包夹层里。',
      opts: [
        {
          t: '赌最好的那所', e: {}, roll: {
            p: 0.35,
            win: { e: { int: 14, wealth: -6 }, r: '你进去了，坐在靠窗的位置。' },
            lose: { e: { int: 3, wealth: -12, health: -4 }, r: '差七分，你去了另一所学校。' },
          },
          not: '你没有报那所最好的',
        },
        { t: '报稳的那所', e: { int: 6, bond: 3 }, r: '录取通知贴在公告栏上。', not: '你没有报那所稳的' },
        { t: '不念了', e: { wealth: 10, int: -12 }, f: ['noSchool'], r: '你的同学还在考试，你已经上班。', not: '你把书念完了' },
      ],
    },
    {
      id: 'a_gap', stage: 'teen', key: false,
      text: '同学的新鞋踩在过道上，声音很轻。',
      opts: [
        { t: '装作不在意', e: { bond: 5, int: -3 }, r: '你低头看自己的鞋带。', not: '你没有装作不在意' },
        { t: '去打零工', e: { wealth: 9, int: -6 }, r: '第一个月工资，你买了一双鞋。', not: '你没有去打那份工' },
        { t: '回家要钱', e: { wealth: 7, bond: -8 }, r: '钱拿到了，屋里安静了三天。', not: '你没有开口要钱' },
      ],
    },
    {
      id: 'a_leave', stage: 'teen', key: false, at: 0.75,
      text: '末班车从镇口经过，灯照到你家墙上。',
      opts: [
        {
          t: '考出去', e: { int: 7, wealth: -5 },
          lock: (s) => s.flags.has('noSchool'), lockReason: '你已经不在学校里了',
          r: '你把志愿表填满了外地的城市。', not: '你没有考出去',
        },
        { t: '现在就买票', e: { wealth: 6, bond: -10, int: -6 }, f: ['leftEarly'], r: '车开的时候你没有回头。', not: '你没有上那趟车' },
        { t: '算了', e: { bond: 6, health: 2 }, r: '你回去把院子里的柴堆码好。', not: '你没有算出那句算了' },
      ],
    },
    {
      id: 'a_sick', stage: 'teen', key: false,
      text: '药盒摆在饭桌中间，谁都没动筷子。',
      opts: [
        { t: '去医院陪床', e: { bond: 9, int: -6 }, r: '走廊的灯整夜都亮着。', not: '陪床的不是你' },
        { t: '照常上学', e: { int: 6, bond: -8 }, r: '你考了第一名，没人在意。', not: '你没有去上学' },
      ],
    },

    /* 青年：池 4 抽 3 */
    {
      id: 'y_where', stage: 'youth', key: true, at: 0.05,
      text: '行李摊在床上，装不满一个箱子。',
      opts: [
        { t: '去大城市', e: { wealth: 12, bond: -8 }, f: ['bigcity'], r: '你有了一个地址，也有了三十年。', not: '你没有走成' },
        { t: '留在家乡', e: { bond: 8, wealth: -6 }, r: '你留下了，留在原来的街上。', not: '你没有留下来' },
        {
          t: '出国', e: { wealth: 16, bond: -14, health: -5 }, f: ['abroad'],
          lock: (s) => s.stats.wealth < (s.urban ? 45 : 50), lockReason: '钱不够，手续也办不下来',
          r: '你说的话，在这里没人听得懂。', not: '你没有出去',
        },
      ],
    },
    {
      id: 'y_job', stage: 'youth', key: true, at: 0.20,
      text: '工位隔板比你高，上面贴着一张便利贴。',
      opts: [
        { t: '稳定的那份', e: { wealth: 6, health: 3 }, r: '你按时上班，按时下班。', not: '你没有选那份稳定的' },
        { t: '钱多很累的那份', e: { wealth: 14, health: -10 }, r: '工资到账那天，你在工位睡着。', not: '你没有要那份钱多的' },
        {
          t: '钱少能学的那份', e: { int: 10, wealth: -6 },
          lock: (s) => s.flags.has('noSchool'), lockReason: '这个岗位要学历',
          r: '你换了很多活，学会了怎么开口。', not: '你没有选那份能学的',
        },
      ],
    },
    {
      id: 'y_body', stage: 'youth', key: false,
      text: '体检单上有一行被划了横线。',
      opts: [
        { t: '去医院', e: { health: 10, wealth: -8 }, r: '医生说休息，你请了三天假。', not: '你没有去医院' },
        { t: '忍着', e: { wealth: 3, health: -12 }, r: '你把它折起来，放进抽屉。', not: '你没有忍那一次' },
        { t: '开始跑步', e: { health: 7, con: 5 }, r: '跑道上没有人，你每天都去。', not: '你没有去跑' },
      ],
    },
    {
      id: 'y_house', stage: 'youth', key: false,
      text: '中介把钥匙放在桌上，房租写在纸上。',
      opts: [
        { t: '买下来', e: { wealth: -16, bond: 8 }, f: ['house'], r: '你签了字，三十年按月还。', not: '那套房你没有买' },
        { t: '继续租', e: { wealth: 4, bond: -4 }, r: '你搬了第三次家，东西越来越少。', not: '你没有继续租下去' },
        { t: '回家里住', e: { wealth: 9, bond: 5 }, r: '你把房间钥匙交回去了。', not: '你没有搬回家里' },
      ],
    },

    /* 中年：池 3 抽 2 */
    {
      id: 'm_split', stage: 'mid', key: true, at: 0.10,
      text: '会议室里坐满了人，你的名字在白板上。',
      opts: [
        { t: '往上争', e: { wealth: 16, health: -9, bond: -6 }, r: '你坐到了那张桌子旁边。', not: '你没有往上争' },
        {
          t: '换行重来', e: {}, roll: {
            p: 0.45,
            win: { e: { wealth: 10, int: 8 }, r: '新行业不认识你，你从头开始。' },
            lose: { e: { wealth: -14, health: -6 }, r: '新行业不认识你，钱也没了。' },
          },
          not: '你没有换那一行',
        },
        { t: '就这样吧', e: { health: 5, wealth: -3 }, r: '白板上的名字被擦掉了。', not: '你没有说那句就这样' },
      ],
    },
    {
      id: 'm_night', stage: 'mid', key: true, at: 0.45,
      text: '你开车回家，停在楼下，没有上去。仪表盘的光是绿的。',
      opts: [
        { t: '第二天辞了职', e: { wealth: -18, health: 4 }, r: '你去做了一件很早想做的事。', not: '你没有辞职' },
        { t: '在车里坐着不动', e: { wealth: 5, health: -5 }, r: '第二天照常上班，什么都没发生。', not: '你上去了' },
        { t: '给老朋友打电话', e: { bond: 9, health: 2 }, r: '你们聊到凌晨，什么也没解决。', not: '那个电话你没有打' },
      ],
    },
    {
      id: 'm_parent', stage: 'mid', key: false,
      text: '病危通知贴在床头，笔在护士手里。',
      opts: [
        { t: '请长假', e: { bond: 10, wealth: -12 }, r: '你签了很多次名字。', not: '你没有请那个长假' },
        { t: '请护工', e: { wealth: -8, bond: 4, health: -4 }, r: '你交了钱，人交给了别人。', not: '你没有请护工' },
        { t: '让他们先顶着', e: { bond: -9, wealth: 2 }, r: '电话里，你没有接那个话头。', not: '你先赶回去了' },
      ],
    },

    /* 晚年：固定 2 */
    {
      id: 'l_retire', stage: 'late', key: false,
      text: '退休证放在抽屉最上面，压着一张合影。',
      opts: [
        { t: '按时退', e: { health: 6, wealth: -4 }, r: '你开始每天早起，没有地方可去。', not: '你没有按时退' },
        { t: '再干几年', e: { wealth: 10, health: -8 }, r: '你又干了四年，工牌换了两次。', not: '你没有再干那几年' },
      ],
    },
    {
      id: 'l_newyear', stage: 'late', key: false, at: 0.55,
      text: '屋里摆了碗筷。你数了一遍，又数了一遍。',
      opts: [
        { t: '来了，坐了一屋子', e: { bond: 12, health: 3 }, r: '吵了一整天，你累了。', not: '那屋子没有坐满' },
        { t: '打了一个电话', e: { bond: 3 }, r: '通话八分钟，说完了所有该说的。', not: '那个电话你没有打' },
        { t: '没有可以等的人', e: { con: 2, bond: -6 }, r: '你给自己煮了面，看完了春晚。', not: '你等到了人' },
      ],
    },
  ],

  /* ── 结局 ─────────────────────────────────────── */
  shapes: [
    { id: 'climb', name: '攀升型', line: '你从某一级台阶上爬了上来。爬的时候没觉得，回头看才发现落差。', test: (s) => s.stats.wealth >= 68 },
    { id: 'burn', name: '燃烧型', line: '你把自己当燃料用。烧出来的光是真亮，只是没剩下多少。', test: (s) => s.stats.wealth >= 55 && s.stats.health <= 42 },
    {
      id: 'drift', name: '漂泊型', line: '你换过很多个地址。每个地方都留下了一点，也都没留下全部。',
      test: (s) => ['bigcity', 'abroad', 'leftEarly'].some((f) => s.flags.has(f)) && s.stats.bond <= 52,
    },
    { id: 'guard', name: '看守型', line: '你没走多远。你守着几个人、一间屋、一条街，守了一辈子。', test: (s) => s.stats.bond >= 62 && s.stats.wealth <= 52 },
    { id: 'plain', name: '寻常型', line: '没有大起大落。你上班、还贷、生病、痊愈，然后老了。', test: () => true },
  ],

  epitaphs: [
    { test: (s) => s.stats.bond >= 70, text: '一生不长，但足够装下几个人。' },
    { test: (s) => s.stats.int >= 75, text: '这个人一直在想一件事，没想明白。' },
    { test: (s) => s.shape === 'drift', text: '这个人一直在路上，只是没人知道去哪。' },
    { test: (s) => s.stats.wealth >= 70 && s.stats.bond <= 40, text: '这里躺着一个很少被理解的人。' },
    { test: (s) => s.shape === 'plain' && s.stats.bond >= 40 && s.stats.bond <= 70, text: '他 / 她把日子过完了，没有欠谁。' },
    { test: () => true, text: '他 / 她来过，并且认真过。' },
  ],

  deaths: ['老去', '病', '一场没能挺过去的病', '一场急病', '一次身体先撑不住了'],

  /* ── 案例 A：「我」—— 一份简历 ─────────────────
     固定剧本，无随机。名字显示为「我」，改下面 name 即可换成你的名字。 */
  caseA: {
    id: 'A',
    name: '我',
    tag: '案例・不计入统计',
    subtitle: '一份会动的简历',
    time: '7 幕 · 约 3 分钟',
    birth: { region: '中国', place: '一座省会城市', cls: '小康', urban: '城市', gender: '女' },
    stats: { int: 78, con: 62, cha: 66, wealth: 55, health: 74, bond: 70 },
    scenes: [
      {
        id: 'A1', stage: '少年', age: 18,
        text: '志愿表摊在桌上。父母的名字写在推荐栏之外。',
        opts: [
          { t: '追热门', e: { int: 6, wealth: 4 }, r: '你填了分数最高的那个专业。', not: '你没有追那个热门' },
          { t: '选自己喜欢的', e: { int: 10, bond: -4 }, r: '你填了一个说不清以后干什么的。', not: '你没有选自己喜欢的' },
          { t: '听家里的', e: { bond: 8, int: -2 }, r: '表是别人替你交上去的。', not: '你没有听家里的' },
        ],
      },
      {
        id: 'A2', stage: '少年', age: 20,
        text: '实训室里有一股洗洁精的味道。你的工牌还没印上名字。',
        opts: [
          { t: '进组', e: { int: 8, health: -4 }, r: '你第一次把一整套流程跑完。', not: '你没有进那个组' },
          { t: '不去', e: { health: 4, int: -4 }, r: '那学期你睡得很好。', not: '你去了' },
          { t: '先找实习', e: { wealth: 8, int: 4 }, r: '有人在三天后回了你的邮件。', not: '你没有先去找实习' },
        ],
      },
      {
        id: 'A3', stage: '青年', age: 22,
        text: '寝室清空了。行李箱的轮子在走廊响。',
        opts: [
          { t: '直接工作', e: { wealth: 10, int: -2 }, r: '你比同学早一年领工资。', not: '你没有直接去工作' },
          { t: '读研', e: { int: 10, wealth: -8 }, r: '图书馆的座位固定了下来。', not: '你没有再读三年' },
          { t: '换方向', e: { int: 6, bond: -4 }, r: '你把四年的东西装进一个箱子。', not: '你没有换那个方向' },
        ],
      },
      {
        id: 'A4', stage: '青年', age: 23,
        text: '大堂的灯很亮，制服是新的，鞋底还很硬。',
        opts: [
          { t: '做管理', e: { wealth: 8, int: 4 }, r: '你开始排班，也开始被人排。', not: '你没有做管理' },
          { t: '做顾问', e: { wealth: 10, health: -6 }, r: '一年里你换了七个城市住。', not: '你没有做顾问' },
          { t: '留在一线', e: { bond: 8, wealth: 2 }, r: '你记住了很多客人的姓。', not: '你没有留在一线' },
        ],
      },
      {
        id: 'A5', stage: '青年', age: 28,
        text: '会议室的白板上写着季度目标。你把它擦掉了。',
        opts: [
          { t: '硬啃', e: { wealth: 12, health: -8 }, r: '数字每个月都在往上走。', not: '你没有硬啃下去' },
          { t: '换去做设计', e: { int: 10, wealth: -4, bond: 2 }, r: '你去了一家做设计的公司。', not: '你没有去做设计' },
        ],
      },
      {
        id: 'A6', stage: '中年', age: 33,
        text: '合同最后一页留了三个签名位。你签了第一个。',
        opts: [
          { t: '与别人合作', e: { wealth: 14, bond: 6, health: -6 }, r: '第一个客户是熟人介绍的。', not: '你没有和别人合伙' },
          { t: '一个人做', e: { wealth: 8, health: -8, bond: -6 }, r: '所有的事都排在你一个人的表上。', not: '你没有一个人做' },
        ],
      },
      {
        id: 'A7', stage: '中年', age: 35,
        text: '录取邮件在凌晨到的。图书馆的名字你没读顺。',
        opts: [
          { t: '去读', e: { int: 12, wealth: -8 }, r: '你又成了一个要交作业的人。', not: '你没有去读' },
          { t: '等等再说', e: { wealth: 4, bond: 2 }, r: '你把邮件标成未读，留到了年底。', not: '你没有再等' },
        ],
      },
    ],
    end: {
      heading: '当前进度',
      title: '四十岁之前，你还在换方向。',
      lines: [
        '酒店管理出身，你学会了怎么管人。',
        '做到过总监，也和别人一起开了公司。',
        '现在在香港，读艺术科技与商业。',
      ],
    },
  },

  /* ── 案例 B：甄嬛 ─────────────────────────────
     采用电视剧《甄嬛传》的角色与情节框架，属虚构演绎，非历史人物传记。 */
  caseB: {
    id: 'B',
    name: '甄嬛',
    tag: '案例・不计入统计',
    subtitle: '一局人生',
    time: '6 幕 · 约 3 分钟',
    birth: { region: '清', place: '大理寺少卿甄远道之府', cls: '官宦之家', gender: '女' },
    stats: { int: 82, con: 58, cha: 88, wealth: 60, health: 62, bond: 71 },
    scenes: [
      {
        id: 'B1', stage: '选秀', age: 17,
        text: '殿上很静。你把手拢在袖子里，指甲掐着掌心。',
        opts: [
          { t: '藏锋', e: { int: 6, cha: -4, bond: 2 }, r: '你答得慢，慢到没人再看你。', not: '你没有藏住那点锋芒' },
          { t: '露才', e: { cha: 10, bond: -6 }, r: '一句话说完，殿上有人抬了头。', not: '你没有露出那点才' },
          { t: '求落选', e: { int: 4, bond: -9 }, r: '你念了一首旧诗，还是被留下了。', not: '你没有求过落选' },
        ],
      },
      {
        id: 'B2', stage: '恩宠', age: 19,
        text: '宫墙很高。有人送来的东西，你看了很久，没有拆。',
        opts: [
          { t: '争', e: { cha: 6, bond: -8, health: -4 }, r: '那年的灯，一直点到很晚。', not: '你没有去争' },
          { t: '避', e: { health: 6, cha: -4 }, r: '你称病，宫里安静了整整一冬。', not: '你没有避开' },
          { t: '借力', e: { int: 7, bond: -5 }, r: '你没有出面，事情办成了。', not: '你没有借那份力' },
        ],
      },
      {
        id: 'B3', stage: '情意', age: 21,
        text: '他把一枚旧簪放在你手里，没有说是第几次。',
        opts: [
          { t: '认', e: { bond: 10, health: -8 }, r: '你把簪子收进了最里面的匣子。', not: '你没有认下那枚簪子' },
          { t: '断', e: { int: 8, bond: -12 }, r: '匣子空了。你睡得很稳。', not: '你没有断干净' },
          { t: '拖', e: { bond: -4, cha: 3 }, r: '你没有回话，也没有退回去。', not: '你没有拖下去' },
        ],
      },
      {
        id: 'B4', stage: '离宫', age: 24,
        text: '宫门要关了。你手里那串钥匙已经被收走了。',
        opts: [
          { t: '留下', e: { health: -6, bond: 2 }, r: '你留在了这道门里面。', not: '你没有留下' },
          { t: '出宫修行', e: { health: 6, bond: -6 }, r: '山上的水要自己挑。', not: '你没有出宫' },
          { t: '假死', e: { int: 6, bond: -10, health: -4 }, r: '你的名字从册子上划掉了。', not: '你没有死那一回' },
        ],
      },
      {
        id: 'B5', stage: '回宫', age: 27,
        text: '轿子在宫门外停了。你在帘子后面听见有人叫你的旧称。',
        opts: [
          { t: '回', e: { cha: 8, bond: -8 }, r: '你换了封号，还是同一个人。', not: '你没有回去' },
          { t: '不回', e: { health: 8, wealth: -10 }, r: '轿子走了。你在原地站了很久。', not: '你回去了' },
          { t: '换一种方式回', e: { int: 10, bond: -6, health: -4 }, r: '你带着一整个家族回去。', not: '你没有换那种方式' },
        ],
      },
      {
        id: 'B6', stage: '最后', age: 42,
        text: '殿里只剩你们两个人。她坐在上面，手边的茶已经凉了。',
        opts: [
          { t: '收手', e: { bond: 8, wealth: -6 }, r: '你把那盏茶端下去换了新的。', not: '你没有收手' },
          { t: '走到底', e: { wealth: 14, bond: -14, health: -6 }, r: '你走出殿门的时候，没有人抬头。', not: '你没有走到底' },
          { t: '交出去', e: { bond: 4, wealth: -12 }, r: '你把册子交出去，换了几个人。', not: '你没有交出去' },
        ],
      },
    ],
    ends: [
      {
        id: 'empress', title: '太后 · 四十二岁', test: (s) => s.stats.bond <= 45,
        verdict: '你赢了。赢到最后，能说话的人只剩一个，而她不说话。',
      },
      {
        id: 'taifei', title: '太妃 · 六十一岁', test: (s) => s.stats.bond >= 65,
        verdict: '你把东西一件件交出去。最后手里剩下一枚簪子，你还留着。',
      },
      {
        id: 'guifei', title: '贵妃 · 四十九岁', test: () => true,
        verdict: '你站在中间。上面的人不说话，下面的人不敢说话。',
      },
    ],
  },

  /* ── 界面文案 ─────────────────────────────────── */
  ui: {
    coverKicker: '一场关于出生的抽签',
    coverLede: ['你被随机生在某一个国家、某一个家庭。', '然后带着这些，用十几个选择活完一生。'],
    coverSpec: ['12 个场景', '4 分 40 秒', '零后端', '同种子可复现'],
    enterMain: '抽一次出生',
    enterMainSub: '随机地区、家庭、秘密与生死判定',
    casesTitle: '案例模式',
    casesNote: '固定剧本，属性与结局预设，不计入统计。不是再玩一次，是看一份东西。',
    birthTitle: '出生记录',
    birthNoChoice: '你没有选择以上任何一项。',
    birthEnter: '开始',
    keyNode: '关键节点',
    continueBtn: '继续',
    reroll: '再抽一次',
    againCase: '回到封面',
    seedLabel: '这一局的种子',
    copy: '复制链接',
    copied: '已复制',
    unchosenTitle: '你没选的那几条路',
    scoreLine: '综合分',
    percentileNote: '参考值，非真实分布',
    history: '本机记录',
    footer: '数据为近似值，仅用于游戏。所有内容只存在这台设备上。',
  },
};

if (typeof window !== 'undefined') window.DATA = DATA;
