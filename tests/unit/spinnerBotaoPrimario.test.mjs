import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// PP-720 (PP-660): spinner dentro de botão primário (fundo teal) precisa de arco branco.
// O padrão do Spinner é teal; quem usa trilho branco translúcido (sobre botão) deve passar color="#fff".

const ARQUIVOS = [
  'src/pages/produtos/CadastrarProdutoPage.tsx',
  'src/pages/produtos/ListaProdutosPage.tsx',
  'src/pages/insumos/ListaInsumosPage.tsx',
]

test('spinner com trilho branco (sobre botão) usa arco branco', () => {
  for (const arq of ARQUIVOS) {
    const linhas = readFileSync(new URL(`../../${arq}`, import.meta.url), 'utf8').split('\n')
    const usos = linhas.filter(l => l.includes('<Spinner') && l.includes('rgba(255,255,255'))
    assert.ok(usos.length > 0, `${arq}: spinner de botão não encontrado`)
    for (const l of usos) assert.match(l, /color="#fff"/, `${arq}: spinner teal sobre botão teal: ${l.trim()}`)
  }
})

test('nenhum spinner do projeto tem trilho branco sem arco branco', () => {
  const { execSync } = process.getBuiltinModule('node:child_process')
  const saida = execSync('grep -rn "<Spinner" src || true', { cwd: new URL('../../', import.meta.url), encoding: 'utf8' })
  const ruins = saida.split('\n').filter(l => l.includes('rgba(255,255,255') && !l.includes('color="#fff"'))
  assert.deepEqual(ruins, [])
})
