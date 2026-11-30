// Utilitários para ISBN-10 / ISBN-13.

/** Remove tudo exceto dígitos e X (maiúsculo). */
export function cleanIsbn(value) {
  return String(value ?? '')
    .toUpperCase()
    .replace(/[^0-9X]/g, '')
}

export function isValidIsbn10(isbn) {
  if (!/^\d{9}[\dX]$/.test(isbn)) return false
  let sum = 0
  for (let i = 0; i < 10; i++) {
    const c = isbn[i]
    const v = c === 'X' ? 10 : Number(c)
    sum += v * (10 - i)
  }
  return sum % 11 === 0
}

export function isValidIsbn13(isbn) {
  if (!/^\d{13}$/.test(isbn)) return false
  let sum = 0
  for (let i = 0; i < 12; i++) sum += Number(isbn[i]) * (i % 2 === 0 ? 1 : 3)
  const check = (10 - (sum % 10)) % 10
  return check === Number(isbn[12])
}

export function isbn10to13(isbn10) {
  const core = '978' + isbn10.slice(0, 9)
  let sum = 0
  for (let i = 0; i < 12; i++) sum += Number(core[i]) * (i % 2 === 0 ? 1 : 3)
  return core + ((10 - (sum % 10)) % 10)
}

export function isbn13to10(isbn13) {
  if (!isbn13.startsWith('978')) return null
  const core = isbn13.slice(3, 12)
  let sum = 0
  for (let i = 0; i < 9; i++) sum += Number(core[i]) * (10 - i)
  const check = (11 - (sum % 11)) % 11
  return core + (check === 10 ? 'X' : String(check))
}

/**
 * Normaliza qualquer ISBN válido para ISBN-13.
 * Devolve null se não for um ISBN válido.
 */
export function toIsbn13(value) {
  const c = cleanIsbn(value)
  if (c.length === 13 && isValidIsbn13(c) && /^97[89]/.test(c)) return c
  if (c.length === 10 && isValidIsbn10(c)) return isbn10to13(c)
  return null
}

/**
 * Como toIsbn13, mas aceita também ISBN-13 (978/979) com o dígito de controlo errado.
 * Alguns livros trazem o ISBN impresso com erro; mesmo assim vale a pena procurá-lo
 * e deixá-lo guardar. Devolve null se não tiver forma de ISBN.
 */
export function toIsbn13Loose(value) {
  const strict = toIsbn13(value)
  if (strict) return strict
  const c = cleanIsbn(value)
  return /^97[89]\d{10}$/.test(c) ? c : null
}

/** Explica porque um texto não é um ISBN (para mostrar ao utilizador), ou null se for. */
export function isbnProblem(value) {
  const c = cleanIsbn(value)
  if (toIsbn13(c)) return null
  if (/^97[89]\d{10}$/.test(c)) return 'O último dígito deste ISBN não bate certo (pode estar mal impresso no livro).'
  if (c.length === 13) return `Este código (${c}) é um código de barras de produto, não um ISBN. Procura no livro o número que começa por 978 ou 979, normalmente junto ao código de barras ou na página de direitos.`
  if (c.length === 10) return 'O último dígito deste ISBN-10 não bate certo. Confirma os dígitos.'
  return `Um ISBN tem 10 ou 13 dígitos e este tem ${c.length}. Confirma os dígitos.`
}

/** Indica se o texto parece um ISBN (para decidir o tipo de pesquisa). */
export function looksLikeIsbn(value) {
  return toIsbn13(value) !== null
}

/** Formata um ISBN-13 para apresentação: 978-972-0-04612-3 → simplificado 978-9720046123 */
export function formatIsbn(isbn13) {
  if (!isbn13) return ''
  return isbn13.length === 13 ? `${isbn13.slice(0, 3)}-${isbn13.slice(3)}` : isbn13
}

/** ISBN de editoras portuguesas (978-972, 978-989) ou brasileiras (978-85, 978-65). */
export function isPortugueseIsbn(isbn13) {
  return /^978(972|989|85|65)/.test(isbn13 ?? '')
}

/** ISBN de editoras de Portugal (978-972, 978-989). */
export function isPortugalIsbn(isbn13) {
  return /^978(972|989)/.test(isbn13 ?? '')
}
