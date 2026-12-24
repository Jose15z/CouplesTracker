export interface ShareCardData {
  number: string
  emoji: string | null
  name: string
  type: string
  duration: string | null
  days: string | null
}

const W = 1080
const H = 1350

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fillStyle = fill
  ctx.fill()
}

/** Largest size, down to a floor, at which the text fits; past the floor it is cut with an ellipsis. */
function fitText(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, max: number, from: number, floor: number) {
  let px = from
  ctx.font = font(px)
  while (px > floor && ctx.measureText(text).width > max) {
    px -= 4
    ctx.font = font(px)
  }
  if (ctx.measureText(text).width <= max) return text
  let cut = [...text]
  while (cut.length > 1 && ctx.measureText(`${cut.join('')}…`).width > max) cut = cut.slice(0, -1)
  return `${cut.join('')}…`
}

/** Draws the entry as an image, on the device itself. Nothing leaves the browser. */
export async function drawShareCard(canvas: HTMLCanvasElement, data: ShareCardData) {
  const display = (px: number) => `700 ${px}px "Chakra Petch"`
  const mono = (px: number) => `600 ${px}px "JetBrains Mono Variable"`
  await Promise.all([document.fonts.load(display(80)), document.fonts.load(mono(40))])
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#b01c48'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#7f0f31'
  ctx.fillRect(0, H - 170, W, 170)

  // Lens and brand
  ctx.beginPath()
  ctx.arc(124, 122, 62, 0, Math.PI * 2)
  ctx.fillStyle = '#24161c'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(124, 122, 46, 0, Math.PI * 2)
  ctx.fillStyle = '#63e6d0'
  ctx.fill()
  ctx.fillStyle = '#24161c'
  ctx.fill(new Path2D('M124 146c-3-2-26-18-26-36a14 14 0 0 1 26-7 14 14 0 0 1 26 7c0 18-23 34-26 36z'))
  ctx.fillStyle = '#fff1f4'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.font = display(54)
  ctx.fillText('Couples Tracker', 220, 124)

  // Without dates the text block sits lower and the portrait takes the space.
  const short = !data.duration && !data.days
  const drop = short ? 170 : 0
  const portrait = short ? 560 : 492

  // Screen
  roundRect(ctx, 56, 224, W - 112, 916, 44, '#24161c')
  roundRect(ctx, 80, 248, W - 160, 868, 28, '#e9eee8')
  ctx.strokeStyle = 'rgba(28,45,38,0.08)'
  ctx.lineWidth = 2
  for (let x = 120; x < W - 80; x += 40) {
    ctx.beginPath()
    ctx.moveTo(x, 248)
    ctx.lineTo(x, 700 + drop)
    ctx.stroke()
  }
  for (let y = 288; y < 700 + drop; y += 40) {
    ctx.beginPath()
    ctx.moveTo(80, y)
    ctx.lineTo(W - 80, y)
    ctx.stroke()
  }
  ctx.textAlign = 'center'
  ctx.fillStyle = '#a81843'
  if (data.emoji) {
    ctx.font = `${short ? 380 : 290}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
    ctx.fillText(data.emoji, W / 2, portrait)
  } else {
    ctx.font = display(300)
    ctx.fillText(data.name.charAt(0).toUpperCase(), W / 2, portrait)
  }
  ctx.textAlign = 'left'
  ctx.font = mono(40)
  ctx.fillStyle = '#43524b'
  ctx.fillText(`Nº ${data.number}`, 124, 306)

  ctx.fillStyle = '#17211d'
  const name = fitText(ctx, data.name, display, W - 250, 92, 52)
  ctx.fillText(name, 124, 772 + drop)
  ctx.font = mono(36)
  ctx.fillStyle = '#a81843'
  ctx.fillText(data.type, 124, 850 + drop)
  if (data.duration) {
    ctx.fillStyle = '#17211d'
    const duration = fitText(ctx, data.duration, display, W - 250, 80, 44)
    ctx.fillText(duration, 124, 968)
  }
  if (data.days) {
    ctx.font = mono(38)
    ctx.fillStyle = '#43524b'
    ctx.fillText(data.days, 124, 1048)
  }
  ctx.fillStyle = '#ffc9d6'
  ctx.font = mono(34)
  ctx.textAlign = 'center'
  ctx.fillText('couplestracker.vercel.app', W / 2, H - 84)
}
