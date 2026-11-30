import { describe, expect, it } from 'vitest'
import { isNetworkError, sanitizeRow, withNetworkRetry } from './books.js'

describe('falhas de rede', () => {
  it('reconhece as mensagens de rede dos vários browsers', () => {
    expect(isNetworkError({ message: 'TypeError: Load failed' })).toBe(true)
    expect(isNetworkError({ message: 'TypeError: Failed to fetch' })).toBe(true)
    expect(isNetworkError({ message: 'duplicate key' })).toBe(false)
    expect(isNetworkError(null)).toBe(false)
  })

  it('repete o pedido que falhou por rede', async () => {
    let calls = 0
    const r = await withNetworkRetry(
      async () => (++calls === 1 ? { error: { message: 'TypeError: Load failed' } } : { data: 'ok', error: null }),
      { delayMs: 0 },
    )
    expect(r.data).toBe('ok')
    expect(calls).toBe(2)
  })

  it('não repete erros que não são de rede', async () => {
    let calls = 0
    const r = await withNetworkRetry(
      async () => {
        calls++
        return { error: { code: '23505', message: 'duplicate' } }
      },
      { delayMs: 0 },
    )
    expect(r.error.code).toBe('23505')
    expect(calls).toBe(1)
  })
})

describe('limpeza dos dados antes de gravar', () => {
  it('corrige valores que a base de dados recusaria', () => {
    const r = sanitizeRow({
      title: '  A Criada  ', page_count: 0, isbn13: '123', authors: ['Freida McFadden', ''],
      source: 'outra', status: 'read', rating: 7, cover_url: 'x'.repeat(400000),
    })
    expect(r).toEqual({
      title: 'A Criada', page_count: null, isbn13: null, authors: ['Freida McFadden'],
      source: 'manual', status: 'read', rating: null, cover_url: null,
    })
  })

  it('mantém valores válidos e não acrescenta campos', () => {
    const r = sanitizeRow({ title: 'A Criada', page_count: '352', isbn13: '9789895701124', rating: 3 })
    expect(r).toEqual({ title: 'A Criada', page_count: 352, isbn13: '9789895701124', rating: 3 })
    expect(sanitizeRow({ status: 'want' })).toEqual({ status: 'want' })
  })
})
