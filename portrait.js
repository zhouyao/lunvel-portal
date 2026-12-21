// A still sound portrait, drawn locally. No microphone or audio access.
(() => {
  const ctx = document.getElementById('portrait').getContext('2d')
  if (!ctx) return
  ctx.translate(540, 540)
  ctx.scale(3, 3)
  const {sin, cos, PI} = Math
  const ink = ctx.createLinearGradient(-115, -80, 125, 115)
  ;['#98d7ca', '#c4ece1', '#9fb5e2', '#d9aed1'].forEach((c, i) => ink.addColorStop(i / 3, c))
  ctx.strokeStyle = ink
  ctx.lineWidth = 0.78
  for (let j = 0; j < 68; j++) {
    const t = j / 67
    ctx.globalAlpha = 0.12 + 0.39 * sin(t * PI) ** 2
    ctx.beginPath()
    for (let i = 0; i <= 480; i++) {
      const a = 2 * PI * i / 480
      const r = 94 + 38*t + 16*sin(3*a + t*4) + 10*cos(5*a - t*3) + 7*sin(2*a + 3*t) + 3*cos(9*a + t)
      ctx.lineTo(r * cos(a), r * sin(a))
    }
    ctx.closePath()
    ctx.stroke()
  }
})()
