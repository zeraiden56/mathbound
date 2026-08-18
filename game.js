"use strict";
const CECIL = (() => { const q = new URLSearchParams(location.search); let origin = '*', session = q.get('cecilSession'), slug = q.get('cecilGame') || 'mathbound-arena-das-equacoes'; const version = q.get('cecilAdapter') || 'cecil-game-adapter@1', send = (type, data = {}) => parent.postMessage({ type: `cecil:${type}`, adapterVersion: version, gameSlug: slug, sessionId: session, ...data }, origin); addEventListener('message', e => { if (e.data?.type !== 'cecil:init')
    return; origin = e.origin || '*'; session = e.data.sessionId || session; slug = e.data.gameSlug || slug; send('ready'); }); return { ready: () => send('ready'), progress: (progress, details = {}) => send('progress', { progress, details }), complete: (data = {}) => send('complete', { progress: 100, ...data }) }; })();
function makeLevel(n) { const x = 2 + Math.floor(Math.random() * 8), y = -8 + Math.floor(Math.random() * 17), m = Number((y / x).toFixed(2)); return { x, y, tolerance: Math.max(.18, .55 - n * .008), mission: `Crie uma trajetoria ate (${x}, ${y})`, example: `y = ${m}x` }; }
let current = makeLevel(0);
const $ = (id) => document.getElementById(id), canvas = $('gameCanvas'), ctx = canvas.getContext('2d'), input = $('equationInput'), fire = $('fireButton');
let level = 0, score = 0, attempts = 0, hits = 0, arrows = 3, started = false, animating = false, completed = false, startTime = 0, sound = true, fn = null, points = [];
function parse(raw) { let s = raw.toLowerCase().replace(/\s/g, '').replace(/^y=/, '').replace(/[×·]/g, '*').replace(/[−–]/g, '-').replace(/,/g, '.').replace(/²/g, '^2').replace(/³/g, '^3'); if (!s || !/^[0-9x+*/().^-]+$/.test(s))
    return null; s = s.replace(/(\d|x|\))(?=x|\()/g, '$1*').replace(/\^/g, '**'); try {
    const f = new Function('x', `"use strict";return (${s})`);
    return [0, 1, 5, 10].every(x => Number.isFinite(f(x))) ? f : null;
}
catch {
    return null;
} }
function degree(raw) { const powers = [...raw.matchAll(/x\s*\^\s*(\d+)/gi)].map(m => Number(m[1])), mult = (raw.match(/x/gi) || []).length; return Math.max(1, mult, ...powers); }
function complexity(raw) { const z = raw.replace(/\s/g, '').replace(/^y=/, ''); const d = Math.min(8, degree(z)), terms = (z.match(/[+-]/g) || []).length + 1, ops = new Set(z.match(/[+*/^-]/g) || []).size, groups = (z.match(/\(/g) || []).length; return Math.min(200, d * 15 + Math.min(terms, 8) * 6 + ops * 5 + Math.min(groups, 4) * 4); }
function size() { return { w: canvas.clientWidth, h: canvas.clientHeight }; }
function map(p) { const { w, h } = size(), d = 45; return { x: d + (p.x + 10) / 20 * (w - d * 2), y: d + (10 - p.y) / 20 * (h - d * 2) }; }
function preview() { fn = parse(input.value); points = []; if (fn)
    for (let x = -10; x <= 10; x += .05) {
        const y = fn(x);
        if (Number.isFinite(y) && Math.abs(y) < 40)
            points.push({ x, y });
    } const s = $('equationStatus'); s.textContent = !input.value.trim() ? 'Digite para visualizar' : fn ? `Grau ${degree(input.value)} - bonus de complexidade +${complexity(input.value)}` : 'Equacao incompleta ou invalida'; draw(); }
function grid() { const { w, h } = size(), d = 45; ctx.fillStyle = '#e9f2e9'; ctx.fillRect(0, 0, w, h); ctx.font = '10px system-ui'; for (let i = -10; i <= 10; i++) {
    const a = map({ x: i, y: 0 }), b = map({ x: 0, y: i });
    ctx.strokeStyle = i === 0 ? '#284c48' : '#86aaa055';
    ctx.lineWidth = i === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(a.x, d);
    ctx.lineTo(a.x, h - d);
    ctx.moveTo(d, b.y);
    ctx.lineTo(w - d, b.y);
    ctx.stroke();
    ctx.fillStyle = '#46645e';
    if (i && i % 2 === 0) {
        ctx.fillText(`${i}`, a.x - 6, map({ x: 0, y: 0 }).y + 14);
        ctx.fillText(`${i}`, map({ x: 0, y: 0 }).x + 5, b.y + 3);
    }
} ctx.fillStyle = '#284c48'; ctx.fillText('y', map({ x: 0, y: 10 }).x + 6, d + 8); ctx.fillText('x', w - d - 8, map({ x: 0, y: 0 }).y - 7); }
function draw(arrow) { grid(); if (points.length) {
    ctx.strokeStyle = '#16b9a8';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#16b9a8';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    let open = false;
    for (const p of points) {
        if (p.y < -10 || p.y > 10) {
            open = false;
            continue;
        }
        const q = map(p);
        if (open)
            ctx.lineTo(q.x, q.y);
        else {
            ctx.moveTo(q.x, q.y);
            open = true;
        }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
} const l = current, t = map({ x: l.x, y: l.y }); for (const [r, c] of [[25, '#fff2ce'], [18, '#e7554d'], [11, '#fff2ce'], [5, '#e7554d']]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(t.x, t.y, r, 0, Math.PI * 2);
    ctx.fill();
} ctx.fillStyle = '#17263a'; ctx.font = 'bold 11px system-ui'; ctx.fillText(`(${l.x}, ${l.y})`, t.x - 17, t.y - 31); if (arrow) {
    const q = map(arrow);
    ctx.fillStyle = '#ffae22';
    ctx.beginPath();
    ctx.arc(q.x, q.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d3515';
    ctx.beginPath();
    ctx.moveTo(q.x - 16, q.y);
    ctx.lineTo(q.x + 7, q.y);
    ctx.stroke();
} }
function resize() { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); canvas.width = r.width * d; canvas.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(); }
function toast(m, t) { const e = $('toast'); e.textContent = m; e.className = `toast show ${t}`; setTimeout(() => e.className = 'toast', 1800); }
function beep(ok) { if (!sound)
    return; const A = window.AudioContext || window.webkitAudioContext; if (!A)
    return; const a = new A(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = ok ? 650 : 170; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.06, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .2); o.start(); o.stop(a.currentTime + .2); }
function shoot() { if (!started || animating)
    return; if (!fn) {
    toast('Escreva uma função válida de x.', 'bad');
    return;
} const l = current; attempts++; animating = true; fire.disabled = true; const hit = Math.abs(fn(l.x) - l.y) <= l.tolerance, end = hit ? l.x : 10, start = performance.now(); const frame = (now) => { const x = Math.min(end, (now - start) / 1200 * end), y = fn(x); draw({ x, y }); if (x < end && y > -12 && y < 12)
    requestAnimationFrame(frame);
else
    setTimeout(() => finish(hit), 180); }; requestAnimationFrame(frame); }
function finish(hit) { animating = false; fire.disabled = false; if (hit) {
    hits++;
    const bonus = complexity(input.value);
    score += Math.max(50, 100 - (3 - arrows) * 15) + bonus;
    beep(true);
    toast(`Acerto! Bonus de complexidade +${bonus}`, 'good');
    level++;
    CECIL.progress(Math.min(99, level * 10), { phase: `fase-${level + 1}`, attempts, score, equation: input.value });
    if (level === 10 && !completed)
        end();
    current = makeLevel(level);
    arrows = 3;
    input.value = '';
    hud();
    preview();
    input.focus();
}
else {
    arrows--;
    beep(false);
    toast('Ajuste a curva: ela não cruzou o centro.', 'bad');
    if (!arrows) {
        score = Math.max(0, score - 25);
        arrows = 3;
    }
    hud();
    input.focus();
} }
function hud() { const l = current, p = Math.min(99, level * 10); $('levelValue').textContent = `${level + 1} / INF`; $('scoreValue').textContent = `${score}`; $('arrowsValue').textContent = '♥ '.repeat(arrows).trim(); $('windValue').textContent = 'PLANO x · y'; $('missionLabel').textContent = `MISSÃO ${String(level + 1).padStart(2, '0')}`; $('missionText').textContent = l.mission; $('equationDisplay').innerHTML = 'Funcao <span>livre</span>'; $('progressBar').style.width = `${p}%`; $('progressValue').textContent = `${p}%`; input.placeholder = l.example; draw(); }
function end() { completed = true; const sec = Math.max(1, Math.round((Date.now() - startTime) / 1000)), acc = Math.round(hits / attempts * 100), final = Math.min(500, score + Math.round(acc * .5)); $('finalScore').textContent = `${final}`; $('finalAccuracy').textContent = `${acc}%`; $('finalTime').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; $('endSummary').textContent = `Você dominou retas, parábolas e curvas cúbicas em ${attempts} disparos.`; toast('10 alvos concluidos! O modo infinito continua.', 'good'); CECIL.complete({ score: final, xp: 100, coins: 30, details: { accuracy: acc, timeSeconds: sec, attempts } }); }
function start() { level = score = attempts = hits = 0; arrows = 3; started = true; completed = false; startTime = Date.now(); current = makeLevel(0); input.value = ''; $('startPanel').classList.remove('visible'); $('endPanel').classList.remove('visible'); hud(); preview(); input.focus(); CECIL.progress(0, { phase: 'fase-1' }); }
$('startButton').onclick = start;
$('restartButton').onclick = start;
fire.onclick = shoot;
input.addEventListener('input', preview);
input.addEventListener('keydown', e => { if (e.key === 'Enter')
    shoot(); });
$('soundButton').onclick = () => { sound = !sound; };
addEventListener('keydown', e => { if (e.key === 'Enter' && !started)
    start(); });
addEventListener('resize', resize);
addEventListener('load', () => { resize(); hud(); CECIL.ready(); });
