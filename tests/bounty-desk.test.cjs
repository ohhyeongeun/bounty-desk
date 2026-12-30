'use strict'

const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { webcrypto } = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const HTML_PATH = path.join(__dirname, '..', 'index.html')
const INLINE_SCRIPT = fs.readFileSync(HTML_PATH, 'utf8').split('<script>')[1].split('</script>')[0]

function createAppHarness() {
  const elements = {}
  function makeElement() {
    return {
      value: '',
      checked: false,
      disabled: false,
      hidden: false,
      textContent: '',
      childElementCount: 0,
      width: 0,
      height: 0,
      append() {
        this.childElementCount += 1
      },
      replaceChildren() {
        this.childElementCount = 0
      },
      insertAdjacentHTML() {},
      add() {},
      setAttribute() {},
      set id(k) {
        elements[k] = this
      },
      get id() {
        return Object.keys(elements).find((k) => elements[k] === this)
      },
    }
  }

  const sandbox = {
    window: {},
    Option: class {},
    document: {
      createElement: makeElement,
      getElementById: (k) => (elements[k] ??= makeElement()),
    },
    confirm: () => true,
    crypto: globalThis.crypto ?? webcrypto,
    Blob: globalThis.Blob,
    URL: globalThis.URL,
    Date,
    Math,
    JSON,
    Map,
    Set,
    Array,
    Object,
    Number,
    String,
    Boolean,
    Error,
    Uint8Array,
    setTimeout,
  }

  const ctx = vm.createContext(sandbox)
  const bridge = `
    ;({
      $,
      getCases: () => cases,
      setCases: (next) => { cases = next },
      getCurrent: () => current,
      mask,
      validPolicy,
      render,
      edit,
      dashboard,
      show,
      add,
      make,
      pack,
      parse,
      digest,
      readProofs,
      matches,
      checkLinks,
      record,
      canvas,
    })
  `
  return vm.runInContext(`${INLINE_SCRIPT}\n${bridge}`, ctx, { filename: 'index.html' })
}

describe('Bounty Desk core logic', () => {
  it('masks authorization headers, tokens, emails, and Korean mobile numbers', () => {
    const app = createAppHarness()
    assert.equal(app.mask('Authorization: Bearer secret-jwt-123'), 'Authorization: [가림]')
    assert.equal(app.mask('Bearer eyJhbGciOiJIUzI1NiJ9'), 'Bearer [가림]')
    assert.equal(app.mask('api_key=sk_live_9999'), 'api_key=[가림]')
    assert.equal(app.mask('contact: researcher@example.invalid'), 'contact: [이메일 가림]')
    assert.equal(app.mask('phone 010-1234-5678'), 'phone [전화번호 가림]')
  })

  it('validates HTTPS policy URLs and rejects insecure or credentialed URLs', () => {
    const app = createAppHarness()
    app.$('policy').value = 'https://example.invalid/security'
    assert.equal(app.validPolicy(), true)

    app.$('policy').value = 'http://example.invalid/security'
    assert.equal(app.validPolicy(), false)

    app.$('policy').value = 'https://user:pass@example.invalid/security'
    assert.equal(app.validPolicy(), false)

    app.$('policy').value = 'not-a-url'
    assert.equal(app.validPolicy(), false)
  })

  it('renders KO/EN Markdown reports, masks sensitive text, and excludes private fields', () => {
    const app = createAppHarness()
    app.$('demo').onclick()
    assert.equal(app.getCases().length, 1)
    assert.equal(app.$('export').disabled, true)

    app.$('allowed').checked = true
    app.$('review').checked = true
    app.render()
    assert.equal(app.$('export').disabled, false)

    const koPreview = app.$('preview').textContent
    assert.ok(koPreview.includes('## 기대 결과'))
    assert.ok(!koPreview.includes('sample@example.invalid'))
    assert.ok(koPreview.includes('[이메일 가림]'))
    assert.ok(!koPreview.includes('가상 자료로만 작성한 연습 사례'))

    app.$('lang').value = 'en'
    app.render()
    assert.ok(app.$('preview').textContent.includes('## Expected result'))
  })

  it('round-trips desk-2 JSON, imports legacy bounty-1 JSON, and rejects malformed payloads', () => {
    const app = createAppHarness()
    app.$('demo').onclick()
    const first = app.getCurrent()
    app.add({ program: 'Second Program', title: 'Second Issue' })

    const parsed = app.parse(app.pack())
    assert.equal(parsed.length, 2)

    const legacy = app.parse(JSON.stringify({ format: 'bounty-1', lang: 'ko', data: first.data }))
    assert.equal(legacy.length, 1)

    assert.throws(() => app.parse('{"format":"desk-2","cases":[]}'))
    assert.throws(() => app.parse('{"format":"unknown","cases":[]}'))

    const badDate = JSON.parse(app.pack())
    badDate.cases[0].data.date = '2026-02-30'
    assert.throws(() => app.parse(JSON.stringify(badDate)))

    const dupIds = JSON.parse(app.pack())
    dupIds.cases = [dupIds.cases[0], dupIds.cases[0]]
    assert.throws(() => app.parse(JSON.stringify(dupIds)))
  })

  it('computes SHA-256 digests and validates evidence proof records', async () => {
    const app = createAppHarness()
    const hash = await app.digest(new Blob(['abc']))
    assert.equal(hash, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
    assert.notEqual(hash, await app.digest(new Blob(['abcd'])))

    const valid = app.readProofs([{ alias: 'contact@example.invalid', hash, size: 3 }])
    assert.equal(valid[0].alias, '[이메일 가림]')
    assert.throws(() => app.readProofs([{ alias: 'A', hash: 'short', size: 1 }]))
    assert.throws(() => app.readProofs([{ alias: 'A', hash, size: -1 }]))
  })

  it('detects duplicates, prevents link cycles, caps history at 100, and unlinks on delete', () => {
    const app = createAppHarness()
    app.$('demo').onclick()
    const first = app.getCurrent()

    const twin = app.make({ ...first.data, title: `  ${first.data.title}  ` })
    assert.equal(app.matches(first, twin), true)

    const otherProgram = app.make({ ...first.data, program: 'Other Program' })
    assert.equal(app.matches(first, otherProgram), false)

    app.getCases().push(twin)
    twin.parent = first.id
    for (let i = 0; i < 105; i += 1) {
      app.record(twin, `change-${i}`)
    }
    assert.equal(twin.history.length, 100)

    first.parent = twin.id
    assert.throws(() => app.parse(app.pack()))
    first.parent = ''

    app.show(first)
    app.$('remove').onclick()
    assert.equal(twin.parent, '')
  })

  it('maps pointer drag coordinates onto canvas redaction rectangles', () => {
    const app = createAppHarness()
    const rects = []
    app.canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 })
    app.canvas.width = 200
    app.canvas.height = 200
    app.canvas.setPointerCapture = () => {}
    app.canvas.getContext = () => ({ fillRect: (...args) => rects.push(args) })

    app.canvas.onpointerdown({ isPrimary: true, clientX: 80, clientY: 80 })
    app.canvas.onpointerup({ isPrimary: true, clientX: 20, clientY: 20 })
    assert.deepEqual(rects, [[40, 40, 121, 121]])
  })
})
