import { variant } from './catalog.js'
import { duration as bikeDuration } from './motion.js'
import { Studio } from './studio.js'
import { icon } from './icons.js'
import { steps as bikeSteps, two } from './steps.js'
import { palette } from './model/tools.js'
import { steps as truckSteps, showKit } from './kotetsu/guide.js'
import { paintRefs as truckRefs } from './kotetsu/parts.js'
import { workingParts } from './kotetsu/index.js'

const $ = (s) => document.querySelector(s)
const $$ = (s) => Array.from(document.querySelectorAll(s))
const truck = $('#models').value === '06837'
const steps = variant ? variant.steps : truck ? truckSteps : bikeSteps
const total = steps.length
function duration(n) {
  if (!truck && !variant) return bikeDuration(n)
  const last = studio.plans[n - 1].at(-1)
  return Math.max(1.8, last.start + last.seconds)
}
if (truck) showKit()
const canvas = $('#view'),
  stage = $('.stage'),
  drawer = $('#drawer'),
  slider = $('#slider'),
  hint = $('#hint')
// 塗装色と、スライドマークとして印刷されている色を分ける。
slider.max = total
const paintRefs = variant
  ? variant.paintRefs
  : truck
    ? truckRefs
    : new Map([
        ['パールホワイト', 'TS-45'],
        ['ブラック', 'X-1'],
        ['ホワイト', 'X-2'],
        ['ゴールド', 'TS-21'],
        ['オレンジ', 'X-6'],
        ['レッド', 'X-7'],
        ['ガンメタル', 'X-10'],
        ['クロームシルバー', 'X-11'],
        ['セミグロスブラック', 'X-18'],
        ['フラットブラック', 'XF-1'],
        ['フラットアルミ', 'XF-16'],
        ['メタリックグレイ', 'XF-56'],
      ])
const state = {
  mode: 'show',
  number: total,
  spin: true,
  playing: false,
  solo: null,
  clock: 0,
  phase: 2,
  paint: 2,
  spread: 0,
}
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const ease = (x) => {
  x = clamp(x, 0, 1)
  return x * x * (3 - 2 * x)
}
let studio,
  dirty = true,
  motion = null,
  pointer,
  previous,
  focus = false
const narrow = matchMedia('(max-width:850px)')
const stopHover = () => {
  pointer = null
  hint.hidden = true
  if (studio?.selected) {
    studio.highlight(null)
    dirty = true
  }
  canvas.style.cursor = ''
}
function updateModel() {
  if (!studio) return
  let topInset = 0
  if (state.solo && narrow.matches) {
    const rect = canvas.getBoundingClientRect()
    topInset = clamp(($('#inspect').getBoundingClientRect().bottom - rect.top + 8) / Math.max(rect.height, 1), 0, 0.55)
  }
  studio.display({ ...state, compact: narrow.matches, topInset })
  dirty = true
}
function buttonIcon(id, name, title) {
  const b = $(id)
  b.innerHTML = icon(name)
  b.title = title
  b.setAttribute('aria-label', title)
}
function redraw() {
  const { mode, number, solo, playing, spin } = state
  const info = mode === 'info',
    build = mode === 'build',
    work = build || !!solo
  document.body.classList.toggle('is-work', work)
  document.body.classList.toggle('assembling', build && !solo)
  $('#exhibit').hidden = info
  $('#kit').hidden = !info
  $$('.identity,.guide,#spin,#effects').forEach((el) => (el.hidden = work))
  $('#assembly').hidden = $('#phases').hidden = !build || !!solo
  $('#inspect').hidden = !solo
  $('#spin').setAttribute('aria-checked', spin)
  $$('nav button').forEach((b) => current(b, b.dataset.mode === mode, 'page'))
  if (solo) {
    const { name, code, paints, step, marks, note } = solo.userData
    const colors = new Map(paints.map((k) => palette[k]).map(([n, c]) => [n, c]))
    const customCode = variant
      ? variant.customCode?.(code)
      : truck
        ? /^(CAB|BED|TY|WH\d|PC|RV|AX62|RUB|ML-.)$/.test(code)
        : !/^[A-F]\d+$/.test(code)
    const ref = customCode ? code + '（整理記号）' : code
    $('#part-text').innerHTML =
      '<div class="brand">' +
      ref +
      ' · STEP ' +
      two(step) +
      '</div><h2>' +
      name +
      '</h2>' +
      (marks.length
        ? '<p>スライドマーク ' +
          marks.map((i) => (truck || variant ? 'D' + i : String.fromCharCode(0x245f + i))).join(' ') +
          '</p>'
        : '') +
      Array.from(
        colors,
        ([n, c]) =>
          '<p><span class="swatch" style="background:#' +
          c.toString(16).padStart(6, '0') +
          '"></span>' +
          n +
          (paintRefs.has(n) ? '　' + paintRefs.get(n) : '') +
          '</p>'
      ).join('') +
      (note ? '<p>' + note + '</p>' : '')
  }
  const [title, desc] = steps[number - 1]
  if (truck) {
    $('#finish-label').textContent =
      { 10: '塗装済み', 14: 'メッキ', 17: '加工', 20: '加工', 29: '塗装済み' }[number] || '塗装'
  }
  $('#assembly .brand').textContent = 'STEP ' + two(number)
  $('#assembly h2').textContent = title
  $('#assembly p').textContent = desc
  const set = variant
    ? variant.workingParts(studio.parts, number)
    : truck
      ? workingParts(studio.parts, number)
      : studio.parts.filter((p) => p.userData.step === number)
  const fresh = set.some((p) => p.userData.step === number)
  if (variant) $('#finish-label').textContent = variant.finishLabels?.[number] || (fresh ? '塗装' : '塗装済み')
  $('#step-parts span').textContent = (fresh ? '使用パーツ' : '取付パーツ') + '（' + set.length + '）'
  $('#counter').innerHTML = 'STEP ' + two(number) + ' <span>/ ' + total + '</span>'
  $('#caption').textContent = build ? title : '組み立て完了'
  $('#prev').disabled = build && number === 1
  $('#next').disabled = mode === 'show'
  slider.value = number
  slider.setAttribute('aria-valuetext', number + ' ' + title)
  $('.track').style.setProperty('--fill', ((number - 1) * 100) / (total - 1) + '%')
  $$('#stops button').forEach((b, i) => {
    b.classList.toggle('done', i < number)
    current(b, i === number - 1, 'step')
  })
  buttonIcon(
    '#play',
    playing ? 'pause' : 'play',
    playing ? '一時停止' : build ? '組み立てを再生' : '最初から組み立てを再生'
  )
  updatePhase()
  updateModel()
}
function current(b, yes, value = 'true') {
  if (yes) b.setAttribute('aria-current', value)
  else b.removeAttribute('aria-current')
}
function updatePhase() {
  $$('#phases button').forEach((b, i) => current(b, i === state.phase))
}
function home() {
  if (!studio) return
  const part = state.solo?.userData
  studio.yaw = state.mode === 'show' ? 0.6 : [9, 13].includes(state.number) ? 2.65 : 0.47
  studio.pitch = state.mode === 'show' ? 0.168 : 0.235
  if (part) {
    // ランプやプレートの裏面から表示を始めない。
    studio.yaw = part.center.z < 0 ? 2.55 : 0.59
    studio.pitch = 0.235
    if (['D20', 'F4', 'F5', 'F7', 'A4'].includes(part.code)) studio.yaw = -1.38
    if (['C1', 'E9', 'E12', 'F6', 'A2', 'CW'].includes(part.code)) studio.yaw = 1.19
    if (['A7', 'B1'].includes(part.code)) {
      studio.yaw = -1.38
      studio.pitch = part.code === 'A7' ? 0.9 : 0.62
    }
  }
  if (truck) {
    const n = state.number
    studio.yaw =
      state.mode === 'show'
        ? 0.68
        : [21, 27, 28].includes(n)
          ? -0.88
          : [12, 13, 14, 15, 18, 19].includes(n)
            ? 1.04
            : 0.57
    studio.pitch = state.mode === 'show' ? 0.205 : [1, 3, 4, 7, 10, 11, 22, 24, 26, 28].includes(n) ? -0.49 : 0.34
    if (state.mode === 'build' && n === 9) {
      studio.yaw = -0.65
      studio.pitch = 0.53
    }
    if (part) {
      studio.yaw = part.center.z < 0 ? 2.44 : 0.7
      if (part.center.x > 170 || part.code === 'BED') studio.yaw = -1.05
      else if (part.lamp === 'sign' || part.center.x < -178) studio.yaw = 1.23
      studio.pitch = 0.27
    }
  }
  if (variant) {
    const { yaw, pitch } = variant.view
    const angle = part
      ? (part.angle ?? [part.center.z < 0 ? 2.6 : 0.54, 0.25])
      : state.mode === 'show'
        ? [yaw, pitch]
        : (variant.angles?.[state.number] ?? [0.52, 0.28])
    studio.yaw = angle[0]
    studio.pitch = angle[1]
  }
  studio.zoom = 1
  studio.pan.set(0, 0)
  dirty = true
}
function go(mode, n = total, play = false, solo = null) {
  if (!studio) {
    $('#exhibit').hidden = mode === 'info'
    $('#kit').hidden = mode !== 'info'
    $$('nav button').forEach((b) => current(b, b.dataset.mode === mode, 'page'))
    return
  }
  const leavingInfo = state.mode === 'info'
  stopHover()
  motion = null
  Object.assign(state, {
    mode,
    number: n,
    playing: play,
    solo,
    clock: 0,
    phase: mode === 'build' ? 0 : 2,
    spread: mode === 'build' ? 1 : 0,
    paint: mode === 'build' ? -0.1 : 2,
  })
  if (mode === 'show' && !solo) state.spin = true
  if (mode === 'info' && focus) toggleFocus()
  home()
  redraw()
  if (leavingInfo || mode === 'info') window.scrollTo(0, 0)
}
function manualPhase(i) {
  stopHover()
  state.playing = false
  state.phase = i
  state.clock = [0, 2.65, 3.52 + duration(state.number)][i]
  motion = { fromPaint: clamp(state.paint, -0.1, 1.1), fromSpread: state.spread, target: i, time: 0 }
  redraw()
}
function play() {
  if (!studio) return
  if (state.mode !== 'build') return go('build', 1, true)
  if (state.solo) return go('build', state.number, true)
  stopHover()
  if (motion) {
    // 手動で途中まで進めた姿勢から同じ経路をたどる。
    state.clock =
      state.spread < 1 ? 3.52 + (1 - state.spread) * duration(state.number) : 1.45 + (1.24 * (state.paint + 0.1)) / 1.2
  }
  motion = null
  state.playing = !state.playing
  redraw()
}
function advance(dt) {
  // 低速なソフトウェア描画でも、各段階の待ち時間が引き延ばされないようにする。
  const elapsed = Math.min(dt, studio.software ? 0.55 : 0.12)
  if (state.playing) {
    const seconds = duration(state.number)
    state.clock += elapsed
    if (state.clock >= 4.82 + seconds) {
      if (state.number === total) go('show')
      else go('build', state.number + 1, true)
      return
    }
    const t = state.clock
    const phase = t < 1.45 ? 0 : t < 3.52 ? 1 : 2
    if (phase !== state.phase) {
      state.phase = phase
      updatePhase()
    }
    const lastPaint = state.paint,
      lastSpread = state.spread
    state.paint = ease((t - 1.45) / 1.24) * 1.2 - 0.1
    state.spread = 1 - clamp((t - 3.52) / seconds, 0, 1)
    if (state.paint !== lastPaint || state.spread !== lastSpread) updateModel()
  } else if (motion) {
    motion.time += elapsed
    const { target, fromPaint, fromSpread, time } = motion
    const distance = Math.abs((target === 2 ? 0 : 1) - fromSpread)
    // パーツから完成へ飛ぶ場合も塗装を終えてから動かし、逆再生では先に分解する。
    const toPaint = target ? 1.1 : -0.1
    const paintSeconds = (0.84 * Math.abs(toPaint - fromPaint)) / 1.2
    const moveSeconds = duration(state.number) * distance
    const paintTime = time - (target === 0 ? moveSeconds : 0)
    const moveTime = time - (target === 2 ? paintSeconds : 0)
    const paintPart = paintSeconds ? ease(paintTime / paintSeconds) : 1
    const movePart = moveSeconds ? clamp(moveTime / moveSeconds, 0, 1) : 1
    state.paint = fromPaint + (toPaint - fromPaint) * paintPart
    state.spread = fromSpread + ((target === 2 ? 0 : 1) - fromSpread) * movePart
    if (paintPart === 1 && movePart === 1) motion = null
    updateModel()
  }
}
document.addEventListener('visibilitychange', () => {
  previous = undefined
})
function tick(now) {
  const dt = previous ? (now - previous) / 1000 : 0
  previous = now
  requestAnimationFrame(tick)
  if (document.hidden || state.mode === 'info' || drawer.open) return
  if (state.mode === 'show' && state.spin && !state.solo && !drag) {
    // 描画頻度にかかわらず、回転台は 72 秒で 1 周。
    studio.yaw -= (dt * Math.PI) / 36
    dirty = true
  }
  advance(dt)
  if (studio.update(dt)) dirty = true
  if (dirty) {
    stage.classList.toggle('lights-on', studio.effects.lightsOn)
    studio.render()
    dirty = false
  }
  if (pointer && !drag && !state.solo && !state.playing) {
    const p = studio.pick(...pointer)
    if (studio.selected !== p) {
      studio.highlight(p)
      dirty = true
      hint.hidden = !p
      canvas.style.cursor = p ? 'pointer' : ''
      if (p) hint.innerHTML = '<strong>' + p.userData.code + '</strong>' + p.userData.name
    }
    if (p) {
      hint.style.left = clamp(pointer[0] + 16, 8, innerWidth - hint.offsetWidth - 10) + 'px'
      hint.style.top = Math.max(8, pointer[1] - hint.offsetHeight - 11) + 'px'
    }
    if (state.mode === 'build' || !state.spin) pointer = null
  }
}
function step(n) {
  go('build', clamp(n, 1, total))
}
function next() {
  if (state.mode === 'build') state.number === total ? go('show') : step(state.number + 1)
}
function prev() {
  step(state.mode === 'show' ? total : state.number - 1)
}
$$('[data-mode]').forEach(
  (b) => (b.onclick = () => (b.dataset.mode === 'build' ? go('build', 1, true) : go(b.dataset.mode)))
)
$('#prev').onclick = prev
$('#next').onclick = next
$('#play').onclick = play
slider.oninput = () => step(+slider.value)
slider.onclick = () => {
  if (state.mode !== 'build' || state.solo) step(+slider.value)
}
$$('#phases button').forEach((b, i) => (b.onclick = () => manualPhase(i)))
$('#spin').onclick = () => {
  state.spin = !state.spin
  $('#spin').setAttribute('aria-checked', state.spin)
}
const effectButtons = $$('#effects button')
for (const button of effectButtons) {
  button.setAttribute('aria-label', button.title)
  button.setAttribute('aria-pressed', 'false')
  button.onclick = () => {
    studio.effects.toggle(button.dataset.effect)
    for (const b of effectButtons) b.setAttribute('aria-pressed', studio.effects.active(b.dataset.effect))
    dirty = true
  }
}
$('#reset').onclick = home
$('#back').onclick = () => {
  state.solo = null
  home()
  redraw()
}
$('#origin').onclick = () => step(state.solo.userData.step)
function toggleFocus() {
  focus = !focus
  document.body.classList.toggle('focus', focus)
  buttonIcon('#expand', focus ? 'reduce' : 'expand', focus ? '全画面表示を終了' : '全画面表示')
}
$('#expand').onclick = toggleFocus
function zoom(ratio) {
  if (!studio) return
  studio.zoom = clamp(studio.zoom * ratio, 0.6, 3.8)
  dirty = true
  stopHover()
}
$('#plus').onclick = () => zoom(1.23)
$('#minus').onclick = () => zoom(1 / 1.23)
let drag = null,
  pinch,
  points = new Map()
function pinchGesture() {
  const [[x, y], [u, v]] = points.values()
  return { x: (x + u) / 2, y: (y + v) / 2, distance: Math.hypot(x - u, y - v) }
}
function pan(dx, dy) {
  studio.pan.x += dx / canvas.clientWidth
  studio.pan.y += dy / canvas.clientHeight
  dirty = true
}
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onwheel = (e) => {
  e.preventDefault()
  zoom(Math.exp(-clamp(e.deltaY, -100, 100) * 0.0025))
}
canvas.onpointerdown = (e) => {
  if (!studio || points.size >= 2 || (e.button !== 0 && e.button !== 2)) return
  stopHover()
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId, [e.clientX, e.clientY])
  if (points.size === 2) pinch = pinchGesture()
  drag = { x: e.clientX, y: e.clientY, moved: points.size > 1, pan: e.button === 2 || e.ctrlKey }
  if (drag.pan) canvas.style.cursor = 'move'
}
canvas.onpointermove = (e) => {
  if (!studio) return
  if (!drag) {
    if (e.pointerType === 'mouse' && !state.solo) pointer = [e.clientX, e.clientY]
    return
  }
  if (!points.has(e.pointerId)) return
  points.set(e.pointerId, [e.clientX, e.clientY])
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return
  drag.x = e.clientX
  drag.y = e.clientY
  drag.moved = true
  if (state.mode === 'show' && state.spin && !state.solo) $('#spin').click()
  if (points.size > 1) {
    const next = pinchGesture()
    if (next.distance && pinch.distance) zoom(next.distance / pinch.distance)
    pan(next.x - pinch.x, next.y - pinch.y)
    pinch = next
    return
  }
  if (drag.pan) return pan(dx, dy)
  studio.yaw += dx * 0.008
  studio.pitch = clamp(studio.pitch + dy * 0.006, state.mode === 'show' && !state.solo ? 0.045 : -1.38, 1.4)
  dirty = true
}
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (e) => {
      if (!drag || !points.delete(e.pointerId)) return
      if (points.size) {
        const [x, y] = points.values().next().value
        drag = { x, y, moved: true }
        return
      }
      canvas.style.cursor = ''
      if (e.type === 'pointerup' && !drag.pan && !drag.moved && !state.solo) {
        const obj = studio.pick(e.clientX, e.clientY)
        if (obj) inspect(obj)
      }
      drag = null
    }
canvas.onpointerleave = stopHover
function inspect(p) {
  stopHover()
  state.playing = false
  motion = null
  if (state.mode === 'info') go('show', total, false, p)
  else {
    state.solo = p
    home()
    redraw()
  }
}
document.addEventListener('keydown', (e) => {
  if (drawer.open || $('#image').open || state.mode === 'info' || !studio) return
  if (e.key === 'Escape') {
    if (state.solo) $('#back').click()
    else if (focus) toggleFocus()
  }
  if (e.target === slider || e.target.tagName === 'SELECT') return
  if (e.key === 'ArrowLeft') prev()
  if (e.key === 'ArrowRight') next()
  if (e.key === ' ' && e.target === document.body) {
    e.preventDefault()
    play()
  }
})
const filter = $('#search select'),
  term = $('#search input')
filter.add(new Option('すべての工程', ''))
steps.forEach(([title], i) => {
  const b = document.createElement('button')
  b.title = two(i + 1) + ' ' + title
  b.textContent = two(i + 1)
  b.onclick = () => step(i + 1)
  $('#stops').append(b)
  filter.add(new Option(b.title, i + 1))
})
function showList(parts) {
  const list = $('#list')
  list.replaceChildren()
  const q = term.value.trim().normalize('NFKC').toLowerCase()
  const included =
    (truck || variant) && filter.value
      ? new Set((variant?.workingParts ?? workingParts)(studio.parts, +filter.value))
      : null
  const rows = parts
    ? studio.parts.filter(
        (p) =>
          (included ? included.has(p) : !filter.value || p.userData.step === +filter.value) &&
          p.name.toLowerCase().includes(q)
      )
    : steps
  $('#drawer-title').textContent = parts ? 'パーツ一覧（' + rows.length + '）' : '組み立て工程'
  rows.forEach((item, i) => {
    const b = document.createElement('button')
    b.innerHTML =
      '<strong>' +
      (parts ? item.userData.code : two(i + 1)) +
      '</strong>' +
      (parts ? item.userData.name : item[0]) +
      icon('right')
    current(b, parts ? state.solo === item : state.number === i + 1)
    b.onclick = () => {
      drawer.close()
      if (parts) inspect(item)
      else step(i + 1)
    }
    list.append(b)
  })
  if (!rows.length) list.textContent = '該当するパーツはありません。'
  list.scrollTop = 0
}
function openList(parts, n = '') {
  if (!studio) return
  stopHover()
  term.value = ''
  filter.value = n
  $('#search').hidden = !parts
  showList(parts)
  drawer.showModal()
}
term.oninput = filter.onchange = () => showList(true)
$('#parts').onclick = () => openList(true)
$('#step-parts').onclick = () => openList(true, state.number)
$('#contents').onclick = () => openList(false)
$('#boxart').onclick = () => $('#image').showModal()
$$('dialog').forEach((d) => {
  d.querySelector('.close').onclick = () => d.close()
  d.onclick = (e) => {
    if (e.target === d && e.clientX < d.getBoundingClientRect().left) d.close()
  }
})
try {
  studio = new Studio(canvas, variant || truck)
  studio.resize()
  if (truck || variant) home()
  $('#kitCount').textContent = studio.parts.length
  new ResizeObserver(() => {
    updateModel()
    studio.resize()
  }).observe(canvas)
  $('#loading').hidden = true
  redraw()
  requestAnimationFrame(tick)
} catch (e) {
  console.error(e)
  $('#loading').textContent = '3D 表示には WebGL 2 が必要です。キット情報から箱絵と解説をご覧いただけます。'
  $('#loading').style.padding = '24px'
  $('#parts').disabled = true
  $('.cta').hidden = true
  $('.dock').hidden = true
  $('[data-mode="build"]').disabled = true
}
