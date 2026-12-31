// 三語文字。校對時只需改這個檔案；三種語言的鍵必須一致（tests/lang.test.js 會檢查）。
// c 是顏色：1 黑、-1 白。
const KonaneLang = (() => {
  const src = (a, b, c, d) => `<a href="https://www.bishopmuseum.org/konane2026/">Bishop Museum</a>${d}<a href="https://kauainownews.com/2026/02/11/first-statewide-konane-tournament-in-modern-history-to-be-held-at-bishop-museum-on-oahu/">Kauaʻi Now (${b})</a>${d}<a href="https://kauainownews.com/2024/11/23/kauai-konane-expert-working-to-revitalize-ancient-hawaiian-board-game/">Kauaʻi Now (${c})</a>${d}<a href="https://imagesofoldhawaii.com/konane/">Images of Old Hawaiʻi</a>${d}<a href="https://en.wikipedia.org/wiki/K%C5%8Dnane">Wikipedia</a>`.replace(/^/, a);
  const zc = c => c > 0 ? '黑' : '白', ec = c => c > 0 ? 'Black' : 'White', el = c => ec(c).toLowerCase(), hc = c => c > 0 ? 'ʻeleʻele' : 'keʻokeʻo';
  const cap = s => s[0] === 'ʻ' ? 'ʻ' + s[1].toUpperCase() + s.slice(2) : s[0].toUpperCase() + s.slice(1);

  const zh = {
    code: 'zh-Hant', title: '夏威夷棋 Kōnane', short: '中', language: '語言',
    undo: '悔棋', hint: '提示', new: '新局', learn: '玩法', back: '返回', board: '棋盤',
    newTitle: '開一局新棋', who: '和誰下', computer: '電腦', strength: (n, m) => `實力 ${n}/${m}`, friend: '朋友', friendNote: '平放中間，面對面下',
    level: '難度與棋盤', levels: ['一・入門', '二・熟手', '三・好手', '四・高手'], tablet: '，適合平板',
    first: '誰先拿走中央的石子', me: '我', sound: '落子聲', on: '開', off: '關', go: '擺好棋子',
    you: '你', side: c => zc(c) + '方', firstSide: '先手', secondSide: '後手',
    moves: n => `能走 ${n} 步`, took: n => `吃 ${n}`, bowl: (who, n) => `${who}的木碗，${n} 顆`,
    cell: (r, c, v) => `第${r}列第${c}行，${v ? zc(v) + '子' : '空'}`, aLand: '，可落', aCan: '，可動', aSel: '，已拿起', aLoot: '，待收進木碗',
    end: (w, mode, won, n) => mode === 'two' ? `${zc(w)}方獲勝。${zc(-w)}方無路可走，${zc(w)}方還留著 ${n} 步。` : won ? `你贏了。電腦無路可走，你還留著 ${n} 步。` : `電腦贏了。你無路可走，電腦還留著 ${n} 步。`,
    openMe: '拿走正中央的一顆石子。拿黑執黑，拿白執白，並由你先跳。', openAi: '電腦正在選中央的石子',
    thinking: '電腦在想', aiLoot: '電腦正在收石子',
    loot: '把跳過的石子投進木碗。想連跳，就先點前方的洞', left: k => `還有 ${k} 顆沒收`,
    chainYes: '點金圈可以再跳一次，或收石子停手', chainNo: '前方不能再跳了，把石子投進木碗',
    badChain: () => '那裡跳不過去。連跳只能往同方向，不然就收石子', badJump: c => `那裡跳不過去。要剛好跳過相鄰的一顆${zc(-c)}子`,
    sel: '點要跳去的洞', selLand: '金圈是能落下的洞', selStuck: '這顆現在跳不動，換一顆', canMove: '有金點的石子能動',
    turnMe: c => `輪到你，${zc(c)}子`, turn: c => `輪到${zc(c)}方`,
    lesson: i => `練習 ${i}`, again: '重來', keepGoing: '還能往前跳，再點一次金圈。',
    lessons: [
      { t: '跳過相鄰的白子，落在後面的空洞。只能直走或橫走。', y: '對，被跳過的白子就拿走了。' },
      { t: '同一方向可以一路連跳，但不能轉彎。請一次吃掉兩顆。', y: '兩顆都吃到了。剩下那顆要轉彎向上才跳得過，所以到此為止。' },
      { t: '有一步能立刻獲勝，但它不是吃最多的那步。', y: '白方一步也走不了，你贏了。少吃反而贏，這就是 Kōnane。', n: '白方還能往下跳。找一步讓白方完全動不了。' },
    ],
    learnTitle: '怎麼下 Kōnane',
    rules: `<p>比的不是誰吃得多，而是<b>誰還有路走</b>。輪到你卻跳不動，你就輸了。</p>
      <p>開局時棋盤全滿。先手從正中央那一黑一白裡拿走一顆：拿黑就執黑，拿白就執白，並由這一方先跳。</p>
      <p>跳過的石子要<b>自己收</b>：拖進、甩進你的木碗，或點它一下。收完才換對方。</p>
      <p><b>電腦會跟著你調整。</b>連贏兩局起，它就想得更遠；連輸兩局起，它就放鬆一點。四種棋盤分開記錄，只存在這台裝置。</p>
      <h2>動手練三題</h2><p>練習時會標出能走的地方，正式下棋要自己找。</p>`,
    story: `<h2>下棋時想什麼</h2>
      <p><b>先數路，再吃子。</b>好棋會讓自己能走的變多，或讓對方的變少。數不清時按「提示」，會標出能動的石子，也會顯示雙方各能走幾步。</p>
      <p><b>留私房路。</b>只有你跳得到、對方干擾不了的步，留到最後再用。先急著用掉，等於替對方爭取時間。</p>
      <p><b>連跳不一定要跳完。</b>跳完一次，點同方向的下一個洞就能再跳；開始收石子就算收手。每多吃一顆，也可能替對方開出一條路。</p>
      <h2>棋盤背後的故事</h2>
      <p>Kōnane 是夏威夷原住民的棋。收成時節的 Makahiki 獻給 Lono 神，下棋是這段日子的消遣之一。</p>
      <p>這裡的四種棋盤都是傳統尺寸。Bishop Museum 調查現存的六張古木棋盤，以及 Kona 海岸十多張石棋盤，發現全都是<b>一邊偶數、一邊奇數</b>。這種棋盤的正中央，恰好是一黑一白。</p>
      <p>最大的 14×17 共有 238 格。庫克船長航海隊的紀錄裡，描述的正是一張 238 格、每排 14 格的棋盤，用黑白小石子來下。</p>
      <p>西方人到來之後，這種棋一度幾乎失傳。2026 年，Bishop Museum 舉辦了近代第一次全夏威夷州的比賽，第一級用的就是 6×7。</p>
      <dl><dt>papamū</dt><dd>棋盤，石頭或木板上鑿出一排排淺洞</dd><dt>ʻiliʻili</dt><dd>當棋子的小石子</dd><dt>ʻeleʻele</dt><dd>黑，海浪磨圓的熔岩</dd><dt>keʻokeʻo</dt><dd>白，海浪磨圓的珊瑚</dd><dt>piko</dt><dd>肚臍，也指棋盤的中心</dd></dl>
      <p class="src">也有人說酋長用它推演戰事，但資料只寫「可能」。開局規則各地不同：常見的下法是黑方先拿一顆，白方再拿走相鄰的一顆。這裡採用只拿一顆的下法。</p>
      <p class="src">${src('資料：', '比賽', '復興', '、')}</p>`,
  };

  const en = {
    code: 'en', title: 'Kōnane, Hawaiian checkers', short: 'EN', language: 'Language',
    undo: 'Undo', hint: 'Hint', new: 'New', learn: 'Rules', back: 'Back', board: 'Board',
    newTitle: 'New game', who: 'Play against', computer: 'Computer', strength: (n, m) => `Strength ${n}/${m}`, friend: 'A friend', friendNote: 'Lay it flat between you',
    level: 'Level and board', levels: ['1 · Beginner', '2 · Practised', '3 · Skilled', '4 · Expert'], tablet: ', best on a tablet',
    first: 'Who takes the centre stone', me: 'Me', sound: 'Stone sounds', on: 'On', off: 'Off', go: 'Set the board',
    you: 'You', side: ec, firstSide: 'First', secondSide: 'Second',
    moves: n => `${n} move${n === 1 ? '' : 's'}`, took: n => `Took ${n}`, bowl: (who, n) => `Bowl, ${who}: ${n}`,
    cell: (r, c, v) => `Row ${r}, column ${c}, ${v ? el(v) + ' stone' : 'empty'}`, aLand: ', can land here', aCan: ', can move', aSel: ', picked up', aLoot: ', waiting for the bowl',
    end: (w, mode, won, n) => { const k = `${n} move${n === 1 ? '' : 's'}`; return mode === 'two' ? `${ec(w)} wins. ${ec(-w)} is stuck; ${el(w)} still had ${k}.` : won ? `You win. The computer is stuck; you still had ${k}.` : `The computer wins. You are stuck; it still had ${k}.`; },
    openMe: 'Take one stone from the centre. Its colour is yours, and you jump first.', openAi: 'The computer is choosing a centre stone',
    thinking: 'The computer is thinking', aiLoot: 'The computer is clearing its stones',
    loot: 'Toss captures into your bowl, or tap the next hole to jump again', left: k => `${k} more to clear`,
    chainYes: 'Tap the gold ring to jump again, or clear the stones to stop', chainNo: 'No further jump. Toss the stones into your bowl',
    badChain: () => 'You can’t jump there. Keep to the same direction, or clear the stones', badJump: c => `You can’t jump there. Hop over one ${el(-c)} stone next to yours`,
    sel: 'Tap the hole to jump to', selLand: 'Gold rings are where it can land', selStuck: 'This stone can’t jump now. Try another', canMove: 'Stones with a gold dot can move',
    turnMe: c => `Your turn, ${el(c)}`, turn: c => `${ec(c)} to move`,
    lesson: i => `Puzzle ${i}`, again: 'Reset', keepGoing: 'You can go further. Tap the gold ring again.',
    lessons: [
      { t: 'Jump over the white stone beside you into the empty hole behind it. Up, down or sideways only.', y: 'Right. The stone you jumped is captured.' },
      { t: 'You may keep jumping in one direction, but never turn. Capture two in one go.', y: 'Both captured. Reaching the last one would mean turning upward, so you stop here.' },
      { t: 'One move wins at once, and it isn’t the one that captures most.', y: 'White has no move left, so you win. Taking less can win: that is kōnane.', n: 'White can still jump downward. Find the move that leaves White stuck.' },
    ],
    learnTitle: 'How to play kōnane',
    rules: `<p>It isn’t about who captures more. It is about <b>who can still move</b>. If it’s your turn and you can’t jump, you lose.</p>
      <p>The board starts full. The first player takes one of the two centre stones, one black and one white. That colour is theirs, and that side jumps first.</p>
      <p><b>Clear your own captures.</b> Drag or flick each jumped stone into your bowl, or tap it. Then the turn passes.</p>
      <p><b>The computer adjusts to you.</b> Win two in a row and it starts thinking further ahead; lose two in a row and it eases off. Each board keeps its own record, on this device only.</p>
      <h2>Three puzzles to try</h2><p>Puzzles show where you can move. In a real game you find it yourself.</p>`,
    story: `<h2>What to think about</h2>
      <p><b>Count moves before captures.</b> A good move gives you more to do, or your opponent less. If you lose count, Hint marks the stones that can move and shows how many moves each side has.</p>
      <p><b>Save your private moves.</b> Keep the jumps only you can reach, and your opponent can’t spoil, for the end. Spending them early buys your opponent time.</p>
      <p><b>You don’t have to finish a chain.</b> After a jump, tap the next hole in line to go again, or start clearing stones to stop. Each extra capture may open a path for your opponent.</p>
      <h2>The story behind the board</h2>
      <p>Kōnane is a game of the Native Hawaiian people. It was one of the pastimes of Makahiki, the harvest season dedicated to the god Lono.</p>
      <p>All four boards here are traditional sizes. Bishop Museum surveyed the six surviving old wooden boards and more than a dozen stone boards along the Kona coast, and found that every one was <b>even on one side and odd on the other</b>. The centre of such a board is exactly one black and one white stone.</p>
      <p>The largest, 14×17, has 238 squares. The record of Captain Cook’s voyage describes just such a board: 238 squares, fourteen in a row, played with black and white pebbles.</p>
      <p>After Westerners arrived, the game was nearly lost. In 2026 Bishop Museum hosted the first statewide tournament in modern times, and its first level uses the 6×7 board.</p>
      <dl><dt>papamū</dt><dd>the board: rows of shallow pits in stone or wood</dd><dt>ʻiliʻili</dt><dd>the pebbles used as pieces</dd><dt>ʻeleʻele</dt><dd>black: wave-worn lava</dd><dt>keʻokeʻo</dt><dd>white: wave-worn coral</dd><dt>piko</dt><dd>navel; also the centre of the board</dd></dl>
      <p class="src">Some say chiefs used it to plan battles, but the source only says “possibly”. Openings vary: commonly Black removes a stone and White then removes one next to it. This game uses the one-stone opening.</p>
      <p class="src">${src('Sources: ', 'tournament', 'revival', ', ')}</p>`,
  };

  // 夏威夷語：草稿，尚未經母語者校對。kāu hele、kōnane、papamū 等棋局用語取自字典與棋藝網站。
  const haw = {
    code: 'haw', title: 'Kōnane', short: 'ʻŌ', language: 'ʻŌlelo',
    undo: 'Hoʻihoʻi', hint: 'Kōkua', new: 'Hou', learn: 'Lula', back: 'Hoʻi', board: 'Papamū',
    newTitle: 'Pāʻani hou', who: 'ʻO wai ka hoa pāʻani?', computer: 'Kamepiula', strength: (n, m) => `Ikaika ${n}/${m}`, friend: 'Hoaaloha', friendNote: 'Waiho ma waena o ʻolua',
    level: 'Ka pae a me ka papamū', levels: ['Pae Mua', 'Pae ʻElua', 'Pae ʻEkolu', 'Pae ʻEhā'], tablet: ', no ka mīkini nui',
    first: 'ʻO wai ka mua?', me: 'ʻO wau', sound: 'Ke kani', on: 'ʻAe', off: 'ʻAʻole', go: 'E hoʻomaka',
    you: 'ʻO ʻoe', side: c => cap(hc(c)), firstSide: 'Mua', secondSide: 'Hope',
    moves: n => `${n} hele`, took: n => `ʻAi: ${n}`, bowl: (who, n) => `Ka ʻumeke, ${who}: ${n}`,
    cell: (r, c, v) => `Lālani ${r}, kolamu ${c}, ${v ? 'ʻiliʻili ' + hc(v) : 'hakahaka'}`, aLand: ', hiki ke lele i ʻaneʻi', aCan: ', hiki ke lele', aSel: ', ua koho ʻia', aLoot: ', no ka ʻumeke',
    end: (w, mode, won, n) => `${mode === 'two' ? `Lanakila ka ${hc(w)}!` : won ? 'Lanakila ʻoe!' : 'Lanakila ke kamepiula.'} Nā hele i koe: ${n}.`,
    openMe: 'E lawe i hoʻokahi ʻiliʻili ma ka piko. ʻO ia kou waihoʻoluʻu, a nāu ka hele mua.', openAi: 'Ke koho nei ke kamepiula i ka ʻiliʻili',
    thinking: 'Ke noʻonoʻo nei ke kamepiula', aiLoot: 'Ke ʻohi nei ke kamepiula i ka ʻiliʻili',
    loot: 'E hoʻolei i ka ʻiliʻili i ka ʻumeke. No ka lele hou, e kaomi mua i ka lua aʻe', left: k => `Nā ʻiliʻili i koe: ${k}`,
    chainYes: 'Hiki ke lele hou i ka pōʻai gula, a i ʻole, e ʻohi i ka ʻiliʻili', chainNo: 'ʻAʻole hiki ke lele hou. E hoʻolei i ka ʻiliʻili i ka ʻumeke',
    badChain: () => 'ʻAʻole hiki ke lele i laila. Ma ka laina pololei wale nō', badJump: c => `ʻAʻole hiki ke lele i laila. E lele ma luna o ka ʻiliʻili ${hc(-c)}`,
    sel: 'E koho i ka lua e lele ai', selLand: 'Hiki ke lele i ka pōʻai gula', selStuck: 'ʻAʻole hiki i kēia ke lele. E koho i kekahi ʻiliʻili ʻē aʻe', canMove: 'Hiki ke lele nā ʻiliʻili me ke kiko gula',
    turnMe: c => `Kāu hele kēia (${hc(c)})`, turn: c => `Ka hele a ka ${hc(c)}`,
    lesson: i => `Hoʻomaʻamaʻa ${i}`, again: 'Hana hou', keepGoing: 'Hiki ke lele hou. E kaomi hou i ka pōʻai gula.',
    lessons: [
      { t: 'E lele ma luna o ka ʻiliʻili keʻokeʻo a i ka lua hakahaka.', y: 'Maikaʻi! Ua ʻai ʻia ka ʻiliʻili keʻokeʻo.' },
      { t: 'Hiki ke lele hou ma ka laina pololei. Mai huli. E ʻai i ʻelua ʻiliʻili.', y: 'Maikaʻi! Ua ʻai ʻia nā ʻiliʻili ʻelua. ʻAʻole hiki ke huli, no laila, ua pau ka lele ʻana.' },
      { t: 'Aia hoʻokahi hele e lanakila koke ai ʻoe. ʻAʻole ia ka hele e ʻai nui ai.', y: 'Lanakila ʻoe! ʻAʻohe hele i koe no ka keʻokeʻo.', n: 'Hiki nō i ka keʻokeʻo ke lele. E hoʻāʻo hou.' },
    ],
    learnTitle: 'Pehea e pāʻani ai i ke kōnane',
    rules: `<p class="src">He kāmua kēia unuhi ʻana. <span lang="en">Draft translation, not yet checked by a Hawaiian speaker.</span></p>
      <p>ʻAʻole ka ʻai nui ka mea nui. ʻO <b>ka hele i koe</b> ka mea nui. Inā ʻo kāu hele kēia a ʻaʻole hiki ke lele, ua eo ʻoe.</p>
      <p>Piha ka papamū i ka hoʻomaka ʻana. Aia ma ka piko hoʻokahi ʻiliʻili ʻeleʻele a me hoʻokahi ʻiliʻili keʻokeʻo. Lawe ka mea mua i hoʻokahi. ʻO ia kona waihoʻoluʻu, a nāna ka hele mua.</p>
      <p>Ma hope o ka lele ʻana, <b>e hoʻolei i ka ʻiliʻili i ka ʻumeke</b>. A laila, ka hele a kekahi mea pāʻani.</p>
      <p><b>E loli ana ka ikaika o ke kamepiula.</b> Inā lanakila ʻoe i ʻelua pāʻani, e ikaika aʻe ana ia. Inā eo ʻoe i ʻelua, e emi ana kona ikaika.</p>
      <h2>E hoʻomaʻamaʻa</h2>`,
    story: `<h2>E noʻonoʻo</h2>
      <p><b>E helu mua i nā hele.</b> Maikaʻi ka hele ke nui kāu mau hele, a liʻiliʻi nā hele a kekahi. E kaomi i ke Kōkua no ka ʻike ʻana i nā hele.</p>
      <p><b>E mālama i kekahi mau hele</b> no ka hopena o ka pāʻani.</p>
      <p><b>Hiki ke lele hou, a hiki ke hoʻōki.</b> Nāu e koho.</p>
      <h2>Ka moʻolelo</h2>
      <p>He pāʻani kahiko ke kōnane no Hawaiʻi. Pāʻani ʻia i ka wā Makahiki, ka wā o Lono.</p>
      <p>ʻEhā papamū ma ʻaneʻi: 6×7, 8×11, 12×15 a me 14×17. He mau nui kuʻuna kēia.</p>
      <p>He 238 lua ma ka papamū 14×17. Ua kākau ʻia kēia ʻano papamū i ka wā o Kapena Kuke.</p>
      <p>I ka makahiki 2026, ua mālama ʻia ka hoʻokūkū kōnane ma Bishop Museum. ʻO ka papamū 6×7 ka papamū o ka Pae Mua.</p>
      <dl><dt>papamū</dt><dd>ka papa kōnane</dd><dt>ʻiliʻili</dt><dd>nā pōhaku liʻiliʻi no ka pāʻani</dd><dt>ʻeleʻele</dt><dd>ka ʻiliʻili pele</dd><dt>keʻokeʻo</dt><dd>ka ʻiliʻili koʻa</dd><dt>piko</dt><dd>ka waena o ka papamū</dd></dl>
      <p class="src">${src('Nā kumu: ', '2026', '2024', ', ')}</p>`,
  };
  return { zh, en, haw };
})();
if (typeof module !== 'undefined') module.exports = KonaneLang;
