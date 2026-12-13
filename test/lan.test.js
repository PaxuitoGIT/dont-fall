import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { isEntrypoint, selectAddress } from '../scripts/lan.js'
const net = (...addresses) => ({ wifi: addresses.map((address) => ({ address, internal: false })) })
test('S9 bind just one private IPv4 interface and require a choice on multi-homed laptops', () => {
  for (const address of ['10.0.1.2', '192.168.22.1', '172.16.0.1', '172.31.255.1'])
    assert.equal(selectAddress(net('127.0.0.1', address, '::1')), address)
  const many = net('192.168.1.2', '10.1.1.3')
  assert.throws(() => selectAddress(many), /LAN_IP/)
  assert.equal(selectAddress(many, '10.1.1.3'), '10.1.1.3')
  for (const invalid of ['0.0.0.0', '172.32.0.1', '10.1.1.7', '192.168.1.266', '::']) {
    assert.throws(() => selectAddress(many, invalid))
  }
  assert.throws(() => selectAddress(net('127.0.0.1', '172.15.0.1', '169.254.1.1')))
})
test('S9 entrypoint check works across Node 22+ without import.meta.main', () => {
  const lanUrl = new URL('../scripts/lan.js', import.meta.url).href
  const lanPath = fileURLToPath(lanUrl)
  assert.equal(isEntrypoint(lanUrl, lanPath), true)
  assert.equal(isEntrypoint(lanUrl, fileURLToPath(import.meta.url)), false)
  assert.equal(isEntrypoint(lanUrl, ''), false)
  assert.equal(isEntrypoint(lanUrl, undefined), false)
})
