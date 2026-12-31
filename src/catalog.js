import { icon } from './icons.js'

const kits = [
  {
    id: 'cx500',
    slug: 'cx500',
    brand: 'HONDA',
    model: 'CX500',
    accent: 'TURBO',
    title: 'Honda CX500 ターボ',
    maker: 'タミヤ',
    series: '1/12 オートバイシリーズ No.16',
    steps: 16,
    parts: 104,
    box: './package.jpg',
    description:
      'タミヤ 1/12 Honda CX500 ターボを3Dで鑑賞。パーツの塗装から組み立てまで、説明書に沿った全16工程を追体験できます。',
  },
  {
    id: '06837',
    slug: 'kotetsu',
    brand: 'AOSHIMA',
    model: '虎鐵',
    accent: 'KOTETSU',
    title: '虎鐵 KOTETSU',
    maker: 'アオシマ',
    series: '1/32 ザ☆デコトラ No.4',
    steps: 29,
    parts: 288,
    box: './kotetsu.jpg',
    description: 'アオシマ 1/32 虎鐵。牽引車と平箱トレーラーを全 29 工程で組み立てる 3D 展示です。',
  },
]

const $ = (selector) => document.querySelector(selector)
const number = (index) => String(index + 1).padStart(2, '0')
const name = (kit) => `${kit.model} <em>${kit.accent}</em>`
const series = (kit) => `${kit.maker} <b></b> ${kit.series}`
const preview = (kit) => `./models/${kit.slug}.webp`

function card(kit, index) {
  return `
    <a class="model-card ${kit.slug}" href="?kit=${kit.id}">
      <div class="cover">
        <span class="serial">No. <strong>${number(index)}</strong></span>
        <span class="render"><img src="${preview(kit)}" alt="" width="1440" height="810" /></span>
      </div>
      <div class="card-body">
        <div class="brand">${kit.brand}</div>
        <h2>${name(kit)}</h2>
        <div class="series">${series(kit)}</div>
        <div class="card-meta">
          <span>${icon('layers')}<strong>${kit.steps}</strong>工程</span>
          <span>${icon('grid')}<strong>${kit.parts}</strong>パーツ</span>
          <span class="open-model">3Dで見る ${icon('forward')}</span>
        </div>
      </div>
    </a>`
}

function showCatalog() {
  document.body.classList.add('is-home')
  $('#help').hidden = false
  $('#help').onclick = () => $('#guide').showModal()
  $('#cards').innerHTML = kits.map(card).join('')
  const buttons = document.querySelectorAll('[data-cover]')
  const covers = document.querySelectorAll('.cover img')
  for (const button of buttons) {
    button.onclick = () => {
      if (button.ariaPressed === 'true') return
      for (const b of buttons) b.ariaPressed = String(b === button)
      const box = button.dataset.cover === 'box'
      covers.forEach((img, index) => {
        const kit = kits[index]
        img.parentElement.className = box ? 'carton' : 'render'
        img.src = box ? kit.box : preview(kit)
        img.alt = box ? 'パッケージの箱絵' : ''
      })
    }
  }
}

function showViewer(kit) {
  document.title = kit.title + ' ｜ pulamo プラモデル図鑑'
  $('meta[name=description]').content = kit.description
  document.body.classList.add(kit.slug)
  const models = $('#models')
  models.hidden = $('nav').hidden = $('#parts').hidden = false
  kits.forEach((item, index) => models.add(new Option(number(index) + '　' + item.model, item.id)))
  models.value = kit.id
  models.onchange = () => {
    const url = new URL(location.href)
    if (models.value) url.searchParams.set('kit', models.value)
    else url.searchParams.delete('kit')
    models.value = kit.id
    location.assign(url)
  }
  $('#view').ariaLabel = kit.title + 'の3Dモデル。' + $('#view').ariaLabel
  document.querySelectorAll('.identity .brand, .intro .brand').forEach((el) => (el.textContent = kit.brand))
  document.querySelectorAll('h1').forEach((el) => (el.innerHTML = name(kit)))
  $('.series').innerHTML = series(kit)
  document.querySelectorAll('.carton img, #image img').forEach((img) => {
    img.src = kit.box
    img.alt = kit.maker + ' ' + kit.title + 'のパッケージ'
  })
  import('./main.js').catch((error) => {
    console.error(error)
    $('#loading').textContent = 'モデルを読み込めませんでした。ページを再読み込みしてください。'
  })
}

const id = new URL(location.href).searchParams.get('kit')
const selected = kits.find((kit) => kit.id === id)
document.body.append($(selected ? '#viewer' : '#catalog').content)
document.querySelectorAll('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
if (selected) showViewer(selected)
else showCatalog()
