import { icon } from './icons.js'

import { kits } from './collection.js'
import { describe } from './kits/info.js'

const loaders = import.meta.glob('./kits/*/index.js')
export let variant

const $ = (selector) => document.querySelector(selector)
const number = (index) => String(index + 1).padStart(2, '0')
const name = (kit) => (kit.accent ? `${kit.model} <em>${kit.accent}</em>` : kit.model)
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

async function showViewer(kit) {
  document.title = kit.title + ' ｜ pulamo プラモデル図鑑'
  $('meta[name=description]').content = kit.description
  document.body.classList.add(kit.slug)
  const models = $('#models')
  models.hidden = $('nav').hidden = $('#parts').hidden = false
  const compactMenu = matchMedia('(max-width: 600px)')
  const fillModels = () => {
    models.length = 1
    kits.forEach((item, index) => {
      const prefix = compactMenu.matches ? '' : number(index) + '　'
      models.add(new Option(prefix + item.model, item.id))
    })
    models.value = kit.id
  }
  fillModels()
  compactMenu.addEventListener('change', fillModels)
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
  try {
    const load = loaders[`./kits/${kit.id}/index.js`]
    if (load) {
      variant = await load()
      describe(kit, variant.info)
      document.body.classList.toggle('many-steps', variant.steps.length > 18)
    }
    await import('./main.js')
  } catch (error) {
    console.error(error)
    $('#loading').textContent = 'モデルを読み込めませんでした。ページを再読み込みしてください。'
  }
}

const id = new URL(location.href).searchParams.get('kit')
const selected = kits.find((kit) => kit.id === id?.replace(/^HA(?=40123$)/i, ''))
document.body.append($(selected ? '#viewer' : '#catalog').content)
document.querySelectorAll('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
if (selected) showViewer(selected)
else showCatalog()
