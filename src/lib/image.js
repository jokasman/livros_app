// Fotografias de capas: leitura, recorte e redução para um JPEG pequeno guardado como data URL.

/** Carrega uma fotografia e devolve uma versão reduzida (para mostrar no ecrã de recorte). */
export async function loadPhoto(file, maxSide = 1600) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.naturalWidth * scale)
    canvas.height = Math.round(img.naturalHeight * scale)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    const out = new Image()
    out.src = canvas.toDataURL('image/jpeg', 0.9)
    await out.decode()
    return out
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Mantém o retângulo de recorte dentro da imagem e com um tamanho mínimo. Valores em 0..1. */
export function clampCrop({ x, y, w, h }, min = 0.1) {
  w = Math.min(1, Math.max(min, w))
  h = Math.min(1, Math.max(min, h))
  x = Math.min(1 - w, Math.max(0, x))
  y = Math.min(1 - h, Math.max(0, y))
  return { x, y, w, h }
}

/** Recorta (crop em frações 0..1) e reduz para a capa guardada. */
export function cropToCoverDataUrl(img, crop = { x: 0, y: 0, w: 1, h: 1 }, maxWidth = 360, quality = 0.75) {
  const sx = crop.x * img.naturalWidth
  const sy = crop.y * img.naturalHeight
  const sw = crop.w * img.naturalWidth
  const sh = crop.h * img.naturalHeight
  const scale = Math.min(1, maxWidth / sw)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(sw * scale)
  canvas.height = Math.round(sh * scale)
  canvas.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', quality)
}

/** Reduz uma fotografia sem recorte. */
export async function photoToCoverDataUrl(file, maxWidth = 360, quality = 0.75) {
  return cropToCoverDataUrl(await loadPhoto(file), undefined, maxWidth, quality)
}
