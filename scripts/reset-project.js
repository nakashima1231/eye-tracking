#!/usr/bin/env node
/**
 * Script para resetar o projeto ao estado inicial.
 * Remove cache do Metro, pasta .expo e node_modules.
 *
 * Uso: node ./scripts/reset-project.js
 */

const { execSync } = require('child_process')
const path = require('path')
const fs   = require('fs')

const root = path.join(__dirname, '..')

const toRemove = [
  '.expo',
  'node_modules/.cache',
  'android/build',
  'android/app/build',
  'ios/build',
  '.metro-cache',
]

console.log('🧹  Limpando cache do projeto...\n')

for (const rel of toRemove) {
  const full = path.join(root, rel)
  if (fs.existsSync(full)) {
    console.log(`  Removendo: ${rel}`)
    fs.rmSync(full, { recursive: true, force: true })
  }
}

console.log('\n✅  Cache limpo!')
console.log('👉  Execute "npm install && expo start --clear" para reiniciar.\n')
