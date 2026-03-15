// ===== STATE =====
let coins = 1000, energy = 5;
let scores = { sequence: 0, numbers: 0, pattern: 0, pairs: 0 };
let levels = { sequence: 1, numbers: 1, pattern: 1, pairs: 1 };
let currentMode = null;
let game = null;
let powers = { life: 0, slow: 0, peek: 0 };

// ===== MODE: SEQUENCE FLASH =====
const SequenceGame = {
    name: '🔮 Secuencia Flash',
    init(level) {
        const seqLen = 3 + level;
        const gridSize = level <= 3 ? 4 : level <= 6 ? 6 : 9;
        const cols = gridSize <= 4 ? 2 : 3;
        const colors = ['flash', 'flash-violet', 'flash-rose', 'flash-sky'];
        const sequence = [];
        for (let i = 0; i < seqLen; i++) sequence.push(Math.floor(Math.random() * gridSize));

        game = { sequence, playerSeq: [], gridSize, cols, phase: 'show', round: 1, score: 0, lives: 3 + powers.life, showIdx: 0 };
        powers.life = 0;

        const content = document.getElementById('gameContent');
        content.innerHTML = `<div class="seq-grid" id="seqGrid" style="grid-template-columns:repeat(${cols},1fr)"></div>`;
        const grid = document.getElementById('seqGrid');
        for (let i = 0; i < gridSize; i++) {
            const t = document.createElement('div');
            t.className = 'seq-tile disabled';
            t.id = 'st-' + i;
            t.onclick = () => seqTap(i);
            grid.appendChild(t);
        }

        setInst('Observa la secuencia...', 'highlight');
        updateGameUI();
        setTimeout(() => showSequence(), 800);
    }
};

function showSequence() {
    game.phase = 'show';
    game.showIdx = 0;
    const delay = powers.slow > 0 ? 700 : 450;
    const flashTime = powers.slow > 0 ? 500 : 300;

    function flashNext() {
        if (game.showIdx >= game.sequence.length) {
            setTimeout(() => {
                game.phase = 'input';
                game.playerSeq = [];
                document.querySelectorAll('.seq-tile').forEach(t => t.classList.remove('disabled'));
                setInst('¡Tu turno! Repite la secuencia', '');
            }, 300);
            return;
        }
        const idx = game.sequence[game.showIdx];
        const tile = document.getElementById('st-' + idx);
        const colors = ['flash', 'flash-violet', 'flash-rose', 'flash-sky'];
        const c = colors[game.showIdx % colors.length];
        tile.classList.add(c);
        setTimeout(() => { tile.classList.remove(c); game.showIdx++; setTimeout(flashNext, 150); }, flashTime);
    }
    flashNext();
}

function seqTap(i) {
    if (game.phase !== 'input') return;
    const tile = document.getElementById('st-' + i);
    const expected = game.sequence[game.playerSeq.length];

    if (i === expected) {
        tile.classList.add('correct');
        setTimeout(() => tile.classList.remove('correct'), 300);
        game.playerSeq.push(i);
        game.score += 10;

        if (game.playerSeq.length === game.sequence.length) {
            // Round complete!
            game.score += 25;
            game.round++;
            setInst('¡Correcto! Siguiente ronda...', 'highlight');
            document.querySelectorAll('.seq-tile').forEach(t => t.classList.add('disabled'));

            // Add one more to sequence
            game.sequence.push(Math.floor(Math.random() * game.gridSize));
            updateGameUI();
            setTimeout(() => showSequence(), 1000);
        }
    } else {
        tile.classList.add('wrong');
        setTimeout(() => tile.classList.remove('wrong'), 400);
        game.lives--;
        updateGameUI();
        if (game.lives <= 0) {
            endMode();
        } else {
            setInst(`¡Error! Te quedan ${game.lives} vidas. Reintentando...`, 'error');
            document.querySelectorAll('.seq-tile').forEach(t => t.classList.add('disabled'));
            game.playerSeq = [];
            setTimeout(() => showSequence(), 1200);
        }
    }
}

// ===== MODE: NUMBERS =====
const NumbersGame = {
    name: '🔢 Números Fantasma',
    init(level) {
        const numLen = 3 + level;
        let num = '';
        for (let i = 0; i < numLen; i++) num += Math.floor(Math.random() * 10);

        game = { number: num, phase: 'show', round: 1, score: 0, lives: 3 + powers.life, numLen };
        powers.life = 0;

        const content = document.getElementById('gameContent');
        content.innerHTML = `
      <div class="num-display" id="numDisp">${num}</div>
      <input type="text" class="num-input" id="numIn" placeholder="Escribe el número" style="display:none" maxlength="${numLen + 5}">
    `;
        document.getElementById('gBtn').style.display = 'none';

        setInst('¡Memoriza este número!', 'highlight');
        updateGameUI();

        const showTime = Math.max(1500, 800 + numLen * 350);
        setTimeout(() => {
            document.getElementById('numDisp').classList.add('hidden');
            document.getElementById('numIn').style.display = 'block';
            document.getElementById('numIn').focus();
            document.getElementById('gBtn').style.display = 'inline-block';
            document.getElementById('gBtn').textContent = 'VERIFICAR';
            setInst('¿Cuál era el número?', '');
            game.phase = 'input';
        }, showTime);
    }
};

function checkNumber() {
    const input = document.getElementById('numIn').value.trim();
    if (input === game.number) {
        game.score += 20 + game.numLen * 5;
        game.round++;

        // Next round: longer number
        game.numLen++;
        let num = '';
        for (let i = 0; i < game.numLen; i++) num += Math.floor(Math.random() * 10);
        game.number = num;

        setInst('¡Correcto! Siguiente número...', 'highlight');
        document.getElementById('gBtn').style.display = 'none';
        document.getElementById('numIn').style.display = 'none';

        const disp = document.getElementById('numDisp');
        disp.textContent = num;
        disp.classList.remove('hidden');
        updateGameUI();

        const showTime = Math.max(1500, 800 + game.numLen * 350);
        setTimeout(() => {
            disp.classList.add('hidden');
            const inp = document.getElementById('numIn');
            inp.value = '';
            inp.style.display = 'block';
            inp.maxLength = game.numLen + 5;
            inp.focus();
            document.getElementById('gBtn').style.display = 'inline-block';
            setInst('¿Cuál era el número?', '');
            game.phase = 'input';
        }, showTime);
    } else {
        game.lives--;
        updateGameUI();
        if (game.lives <= 0) {
            setInst(`Era: ${game.number}`, 'error');
            setTimeout(endMode, 1200);
        } else {
            setInst(`¡Incorrecto! Era: ${game.number}. Vidas: ${game.lives}`, 'error');
            document.getElementById('numIn').value = '';

            setTimeout(() => {
                game.numLen = Math.max(3, game.numLen);
                let num = '';
                for (let i = 0; i < game.numLen; i++) num += Math.floor(Math.random() * 10);
                game.number = num;
                document.getElementById('gBtn').style.display = 'none';
                document.getElementById('numIn').style.display = 'none';
                const disp = document.getElementById('numDisp');
                disp.textContent = num;
                disp.classList.remove('hidden');
                setInst('¡Memoriza este número!', 'highlight');
                const showTime = Math.max(1500, 800 + game.numLen * 350);
                setTimeout(() => {
                    disp.classList.add('hidden');
                    const inp = document.getElementById('numIn');
                    inp.value = '';
                    inp.style.display = 'block';
                    inp.focus();
                    document.getElementById('gBtn').style.display = 'inline-block';
                    setInst('¿Cuál era el número?', '');
                    game.phase = 'input';
                }, showTime);
            }, 1200);
        }
    }
}

// ===== MODE: PATTERN =====
const PatternGame = {
    name: '🧩 Patrón Visual',
    init(level) {
        const gridSize = level <= 2 ? 4 : level <= 4 ? 5 : 6;
        const cellCount = level + 3;
        const total = gridSize * gridSize;
        const litCells = new Set();
        while (litCells.size < Math.min(cellCount, total - 1)) litCells.add(Math.floor(Math.random() * total));

        game = { gridSize, litCells: [...litCells], playerCells: new Set(), phase: 'show', round: 1, score: 0, lives: 3 + powers.life, cellCount };
        powers.life = 0;

        const content = document.getElementById('gameContent');
        content.innerHTML = `<div class="pat-grid" id="patGrid" style="grid-template-columns:repeat(${gridSize},1fr);max-width:${gridSize * 75}px"></div>`;
        const grid = document.getElementById('patGrid');
        for (let i = 0; i < total; i++) {
            const c = document.createElement('div');
            c.className = 'pat-cell' + (game.litCells.includes(i) ? ' lit' : '') + ' disabled';
            c.id = 'pc-' + i;
            c.onclick = () => patTap(i);
            grid.appendChild(c);
        }

        document.getElementById('gBtn').style.display = 'none';
        setInst('¡Memoriza las celdas iluminadas!', 'highlight');
        updateGameUI();

        const showTime = 1200 + cellCount * 250;
        setTimeout(() => {
            document.querySelectorAll('.pat-cell').forEach(c => { c.classList.remove('lit', 'disabled'); });
            game.phase = 'input';
            game.playerCells = new Set();
            document.getElementById('gBtn').style.display = 'inline-block';
            document.getElementById('gBtn').textContent = `VERIFICAR (0/${game.litCells.length})`;
            setInst('Toca las celdas que estaban iluminadas', '');
        }, showTime);
    }
};

function patTap(i) {
    if (game.phase !== 'input') return;
    const cell = document.getElementById('pc-' + i);
    if (game.playerCells.has(i)) {
        game.playerCells.delete(i);
        cell.classList.remove('selected');
    } else {
        game.playerCells.add(i);
        cell.classList.add('selected');
    }
    document.getElementById('gBtn').textContent = `VERIFICAR (${game.playerCells.size}/${game.litCells.length})`;
}

function checkPattern() {
    const correct = new Set(game.litCells);
    const player = game.playerCells;
    let allCorrect = correct.size === player.size;
    if (allCorrect) correct.forEach(c => { if (!player.has(c)) allCorrect = false; });

    // Visual feedback
    document.querySelectorAll('.pat-cell').forEach((c, i) => {
        c.classList.add('disabled');
        if (correct.has(i)) c.classList.add('correct-cell');
        if (player.has(i) && !correct.has(i)) c.classList.add('wrong-cell');
    });

    if (allCorrect) {
        game.score += 15 + game.cellCount * 5;
        game.round++;
        game.cellCount++;
        setInst('¡Perfecto! Siguiente ronda...', 'highlight');
        updateGameUI();

        setTimeout(() => {
            const total = game.gridSize * game.gridSize;
            game.litCells = [];
            const litSet = new Set();
            while (litSet.size < Math.min(game.cellCount, total - 1)) litSet.add(Math.floor(Math.random() * total));
            game.litCells = [...litSet];

            const grid = document.getElementById('patGrid');
            grid.innerHTML = '';
            for (let i = 0; i < total; i++) {
                const c = document.createElement('div');
                c.className = 'pat-cell' + (game.litCells.includes(i) ? ' lit' : '') + ' disabled';
                c.id = 'pc-' + i;
                c.onclick = () => patTap(i);
                grid.appendChild(c);
            }
            document.getElementById('gBtn').style.display = 'none';
            setInst('¡Memoriza las celdas iluminadas!', 'highlight');

            const showTime = 1200 + game.cellCount * 250;
            setTimeout(() => {
                document.querySelectorAll('.pat-cell').forEach(c => { c.classList.remove('lit', 'disabled'); });
                game.phase = 'input';
                game.playerCells = new Set();
                document.getElementById('gBtn').style.display = 'inline-block';
                document.getElementById('gBtn').textContent = `VERIFICAR (0/${game.litCells.length})`;
                setInst('Toca las celdas que estaban iluminadas', '');
            }, showTime);
        }, 1000);
    } else {
        game.lives--;
        updateGameUI();
        if (game.lives <= 0) {
            setInst('¡Sin vidas! Fin del juego', 'error');
            setTimeout(endMode, 1200);
        } else {
            setInst(`¡Incorrecto! Vidas: ${game.lives}. Reintentando...`, 'error');
            setTimeout(() => {
                const total = game.gridSize * game.gridSize;
                const grid = document.getElementById('patGrid');
                grid.innerHTML = '';
                for (let i = 0; i < total; i++) {
                    const c = document.createElement('div');
                    c.className = 'pat-cell' + (game.litCells.includes(i) ? ' lit' : '') + ' disabled';
                    c.id = 'pc-' + i;
                    c.onclick = () => patTap(i);
                    grid.appendChild(c);
                }
                document.getElementById('gBtn').style.display = 'none';
                setInst('¡Memoriza las celdas iluminadas!', 'highlight');
                const showTime = 1200 + game.cellCount * 250;
                setTimeout(() => {
                    document.querySelectorAll('.pat-cell').forEach(c => { c.classList.remove('lit', 'disabled'); });
                    game.phase = 'input';
                    game.playerCells = new Set();
                    document.getElementById('gBtn').style.display = 'inline-block';
                    document.getElementById('gBtn').textContent = `VERIFICAR (0/${game.litCells.length})`;
                    setInst('Toca las celdas que estaban iluminadas', '');
                }, showTime);
            }, 1200);
        }
    }
}

// ===== MODE: PAIRS =====
const PairsGame = {
    name: '🃏 Pares Ocultos',
    init(level) {
        const pairCount = Math.min(3 + level, 8);
        const total = pairCount * 2;
        const cols = total <= 6 ? 3 : total <= 12 ? 4 : total <= 16 ? 4 : 4;
        const emojis = ['🌟', '🎯', '🔥', '💎', '🌈', '🍀', '🎵', '🦋', '🌙', '🍕', '🎮', '⚡', '🌸', '🎪', '🦊'];
        const selected = emojis.slice(0, pairCount);
        const cards = [...selected, ...selected];
        shuffleArr(cards);

        game = { cards, flipped: [], matched: new Set(), phase: 'play', round: 1, score: 0, lives: 3 + powers.life, moves: 0, pairs: 0, totalPairs: pairCount, cols, lockBoard: false };
        powers.life = 0;

        const content = document.getElementById('gameContent');
        content.innerHTML = `<div class="card-grid" id="cardGrid" style="grid-template-columns:repeat(${cols},1fr)"></div>`;
        const grid = document.getElementById('cardGrid');

        // Brief reveal
        cards.forEach((emoji, i) => {
            const card = document.createElement('div');
            card.className = 'mem-card flipped';
            card.id = 'mc-' + i;
            card.innerHTML = `<div class="card-front">${emoji}</div><div class="card-back">?</div>`;
            card.onclick = () => flipCard(i);
            grid.appendChild(card);
        });

        document.getElementById('gBtn').style.display = 'none';
        setInst('¡Memoriza las posiciones!', 'highlight');
        updateGameUI();

        const showTime = 1500 + pairCount * 200;
        setTimeout(() => {
            document.querySelectorAll('.mem-card').forEach(c => c.classList.remove('flipped'));
            game.phase = 'play';
            setInst('¡Encuentra los pares!', '');
        }, showTime);
    }
};

function flipCard(i) {
    if (game.lockBoard || game.matched.has(i) || game.flipped.includes(i)) return;
    const card = document.getElementById('mc-' + i);
    card.classList.add('flipped');
    game.flipped.push(i);

    if (game.flipped.length === 2) {
        game.lockBoard = true;
        game.moves++;
        const [a, b] = game.flipped;

        if (game.cards[a] === game.cards[b]) {
            // Match!
            game.matched.add(a);
            game.matched.add(b);
            game.pairs++;
            game.score += 20;
            document.getElementById('mc-' + a).classList.add('matched');
            document.getElementById('mc-' + b).classList.add('matched');
            game.flipped = [];
            game.lockBoard = false;
            updateGameUI();

            if (game.pairs >= game.totalPairs) {
                game.score += 50;
                setInst('¡Todos los pares encontrados!', 'highlight');
                setTimeout(endMode, 1000);
            }
        } else {
            // No match
            setTimeout(() => {
                document.getElementById('mc-' + a).classList.remove('flipped');
                document.getElementById('mc-' + b).classList.remove('flipped');
                game.flipped = [];
                game.lockBoard = false;
                game.lives--;
                updateGameUI();
                if (game.lives <= 0) {
                    setInst('¡Sin vidas!', 'error');
                    setTimeout(endMode, 800);
                }
            }, 600);
        }
    }
}

// ===== GAME ENGINE =====
function playMode(mode) {
    if (energy <= 0) { openShop(); return; }
    energy--;
    updateTopBar();
    currentMode = mode;

    showScreen('scrGame');
    document.getElementById('gBtn').style.display = 'none';

    const level = levels[mode] || 1;
    document.getElementById('gLevel').textContent = 'Nivel ' + level;

    switch (mode) {
        case 'sequence':
            document.getElementById('gModeName').textContent = SequenceGame.name;
            SequenceGame.init(level);
            break;
        case 'numbers':
            document.getElementById('gModeName').textContent = NumbersGame.name;
            NumbersGame.init(level);
            break;
        case 'pattern':
            document.getElementById('gModeName').textContent = PatternGame.name;
            PatternGame.init(level);
            break;
        case 'pairs':
            document.getElementById('gModeName').textContent = PairsGame.name;
            PairsGame.init(level);
            break;
    }
}

function gameAction() {
    if (!game) return;
    if (currentMode === 'numbers' && game.phase === 'input') checkNumber();
    if (currentMode === 'pattern' && game.phase === 'input') checkPattern();
}

function endMode() {
    const coinReward = Math.floor(game.score * 0.5);
    coins += coinReward;

    // Update level if did well
    if (game.round >= 3 || (currentMode === 'pairs' && game.pairs >= game.totalPairs)) {
        levels[currentMode] = Math.min((levels[currentMode] || 1) + 1, 20);
    }

    scores[currentMode] = Math.max(scores[currentMode] || 0, game.score);
    updateTopBar();
    updateNeuroIQ();

    // Result screen
    const won = game.lives > 0;
    document.getElementById('rEmoji').textContent = won ? '🧬' : '💀';
    document.getElementById('rTitle').textContent = won ? '¡EXCELENTE!' : 'FIN DEL JUEGO';
    document.getElementById('rTitle').className = 'res-title ' + (won ? 'win' : 'lose');
    document.getElementById('rSub').textContent = won
        ? `Completaste ${game.round - 1} rondas en Nivel ${levels[currentMode]}`
        : `Llegaste a la ronda ${game.round}. Puntos: ${game.score}`;
    document.getElementById('rScore').textContent = game.score;
    document.getElementById('rCoins').textContent = '+' + coinReward;
    document.getElementById('rRounds').textContent = game.round - 1;

    showScreen('scrResult');
    if (won) spawnParticles();
}

function replayMode() {
    if (currentMode) playMode(currentMode);
}

// ===== UI =====
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

function goHome() {
    showScreen('scrHome');
    updateNeuroIQ();
    updateLevelTags();
}

function setInst(text, cls) {
    const el = document.getElementById('gInst');
    el.textContent = text;
    el.className = 'game-instruction' + (cls ? ' ' + cls : '');
}

function updateGameUI() {
    if (!game) return;
    document.getElementById('gScore').textContent = game.score;
    document.getElementById('gRound').textContent = game.round;
    document.getElementById('gLives').textContent = game.lives;
}

function updateTopBar() {
    document.getElementById('energyV').textContent = energy;
    document.getElementById('coinV').textContent = coins.toLocaleString();
}

function updateNeuroIQ() {
    const total = (scores.sequence || 0) + (scores.numbers || 0) + (scores.pattern || 0) + (scores.pairs || 0);
    const iq = Math.min(200, Math.floor(total / 4));
    document.getElementById('bsNum').textContent = iq;
    document.getElementById('bsCircle').style.setProperty('--bs-pct', Math.min(100, iq / 2) + '%');
    document.getElementById('bsSeq').textContent = scores.sequence || 0;
    document.getElementById('bsNums').textContent = scores.numbers || 0;
    document.getElementById('bsPat').textContent = scores.pattern || 0;
    document.getElementById('bsPair').textContent = scores.pairs || 0;
}

function updateLevelTags() {
    document.getElementById('lvSeq').textContent = 'Nivel ' + (levels.sequence || 1);
    document.getElementById('lvNums').textContent = 'Nivel ' + (levels.numbers || 1);
    document.getElementById('lvPat').textContent = 'Nivel ' + (levels.pattern || 1);
    document.getElementById('lvPair').textContent = 'Nivel ' + (levels.pairs || 1);
}

function shuffleArr(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } }

function spawnParticles() {
    const e = ['✨', '🧬', '⚡', '💫', '🌟', '🎯'];
    for (let i = 0; i < 20; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.textContent = e[Math.floor(Math.random() * e.length)];
        p.style.left = Math.random() * 100 + 'vw';
        p.style.top = (40 + Math.random() * 40) + 'vh';
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1000);
    }
}

// ===== SHOP =====
function openShop() { document.getElementById('shopOv').classList.add('open'); }
function closeShop() { document.getElementById('shopOv').classList.remove('open'); }
function buyEnergy(amt, price) { energy += amt; updateTopBar(); closeShop(); }
function buyCoins(amt, price) { coins += amt; updateTopBar(); closeShop(); }
function buyPower(type, cost) {
    if (coins < cost) return;
    coins -= cost; powers[type]++; updateTopBar(); closeShop();
}

// Init
updateNeuroIQ();
updateLevelTags();
