// キット固有の資料を表示。トップページでは模型や説明書を読み込まない。
export function describe(kit, info) {
  const $ = (selector) => document.querySelector(selector)
  $('.intro h2').textContent = info.title
  $('.intro p').textContent = info.intro
  $('.intro dl').innerHTML = `
    <dt>メーカー</dt><dd>${kit.maker}</dd>
    <dt>シリーズ</dt><dd>${kit.series}</dd>
    <dt>製品番号</dt><dd>${kit.id === '40123' ? '40123（HA40123）' : kit.id}</dd>
    <dt>完成サイズ</dt><dd>${info.size}</dd>
    <dt>組み立て</dt><dd>全 ${kit.steps} 工程・展示 <span id="kitCount">${kit.parts}</span> 点</dd>`
  $('figcaption').textContent = 'パッケージ　／　' + kit.maker + ' ' + kit.title
  $('.story').innerHTML = info.stories
    .map(([title, text]) => `<section><h3>${title}</h3><p>${text}</p></section>`)
    .join('')
  $('#kit footer').innerHTML =
    '資料　' +
    info.sources.map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener">${name}</a>`).join(' ／ ') +
    ' ／ <a href="https://github.com/Cygra/pulamo/blob/main/docs/' +
    kit.id +
    '.md" target="_blank" rel="noopener">工程別の部品表</a>。' +
    info.note +
    ' 製品名・商標・パッケージの権利は各権利者に帰属します。'
  if (kit.id === '40123') {
    const effects = $('#effects')
    effects
      .querySelectorAll('span, [data-effect=brake], [data-effect=left], [data-effect=right], [data-effect=hazard]')
      .forEach((el) => el.remove())
    for (const [key, title] of Object.entries({ headlight: '航海灯', tail: '船尾灯', smoke: '煙突' })) {
      const button = effects.querySelector('[data-effect=' + key + ']')
      button.title = button.lastChild.textContent = title
    }
  }
}
