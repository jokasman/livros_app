import { describe, expect, it } from 'vitest'
import { cleanIsbn, isbn10to13, isbn13to10, isValidIsbn10, isValidIsbn13, isbnProblem, looksLikeIsbn, toIsbn13, toIsbn13Loose } from './isbn.js'

describe('isbn', () => {
  it('limpa hífenes e espaços', () => {
    expect(cleanIsbn('978-972-0-04612-3 ')).toBe('9789720046123')
    expect(cleanIsbn('0-306-40615-x')).toBe('030640615X')
  })

  it('valida ISBN-10 e ISBN-13', () => {
    expect(isValidIsbn10('0306406152')).toBe(true)
    expect(isValidIsbn10('0306406153')).toBe(false)
    expect(isValidIsbn10('080442957X')).toBe(true)
    expect(isValidIsbn13('9780306406157')).toBe(true)
    expect(isValidIsbn13('9780306406158')).toBe(false)
  })

  it('converte entre formatos', () => {
    expect(isbn10to13('0306406152')).toBe('9780306406157')
    expect(isbn13to10('9780306406157')).toBe('0306406152')
    expect(isbn13to10('9780804429573')).toBe('080442957X')
    expect(isbn13to10('9791234567896')).toBeNull()
  })

  it('normaliza para ISBN-13', () => {
    expect(toIsbn13('0-306-40615-2')).toBe('9780306406157')
    expect(toIsbn13('978-0-306-40615-7')).toBe('9780306406157')
    expect(toIsbn13('5601234567890')).toBeNull() // EAN de produto, não é livro
    expect(toIsbn13('abc')).toBeNull()
    expect(looksLikeIsbn('O Principezinho')).toBe(false)
  })
})

describe('ISBN com problemas', () => {
  it('aceita ISBN-13 com dígito de controlo errado no modo tolerante', () => {
    expect(toIsbn13Loose('9789720040665')).toBe('9789720040665')
    expect(toIsbn13Loose('978-0-306-40615-7')).toBe('9780306406157')
    expect(toIsbn13Loose('5601234567890')).toBeNull()
  })

  it('explica porque um código não é ISBN', () => {
    expect(isbnProblem('9780306406157')).toBeNull()
    expect(isbnProblem('9780306406158')).toMatch(/último dígito/)
    expect(isbnProblem('5601234567890')).toMatch(/código de barras de produto/)
    expect(isbnProblem('12345')).toMatch(/tem 5/)
  })
})
