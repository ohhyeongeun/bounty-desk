'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const htmlPath = path.join(__dirname, '..', 'index.html')
const html = fs.readFileSync(htmlPath, 'utf8')

assert.match(html, /^<!doctype html>/i, 'index.html must start with <!doctype html>')
assert.match(html, /<meta\s+charset="utf-8"/i, 'index.html must declare UTF-8 charset')

const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)
assert.ok(cspMatch, 'index.html must include a Content-Security-Policy meta tag')
const csp = cspMatch[1]
for (const directive of ["default-src 'none'", "base-uri 'none'", "form-action 'none'"]) {
  assert.ok(csp.includes(directive), `CSP must include ${directive}`)
}

assert.doesNotMatch(
  html,
  /<(?:script|link|img)[^>]+(?:src|href)\s*=\s*["']https?:\/\//i,
  'Offline single-file app must not load external HTTP(S) scripts, stylesheets, or images'
)

const scriptMatches = html.match(/<script>([\s\S]*?)<\/script>/g) || []
assert.equal(scriptMatches.length, 1, 'index.html must contain exactly one inline <script> block')

const scriptBody = scriptMatches[0].replace(/^<script>/, '').replace(/<\/script>$/, '')
new vm.Script(scriptBody, { filename: 'index.html' })

console.log('PASS · HTML structure, strict CSP, offline-only policy, and inline JS syntax')
