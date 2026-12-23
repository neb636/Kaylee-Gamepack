// Pink resin die, drawn in a tiny orthographic view. Projecting the six faces
// here keeps both the bevel and the pips visible in iOS home-screen WebKit.
export const PIPS = [
  [[0,0]], [[-1,-1],[1,1]], [[-1,-1],[0,0],[1,1]],
  [[-1,-1],[1,-1],[-1,1],[1,1]], [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],
  [[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]],
]
// Opposite faces sum to seven. At rest rotate the chosen face back to the eye.
export const FACES = [[0,0],[0,90],[-90,0],[90,0],[0,-90],[0,180]]
type Vector = [number,number,number]

function rotate(rx:number, ry:number) {
  const rad = Math.PI/180
  const cx = Math.cos(rx*rad), sx = Math.sin(rx*rad)
  const cy = Math.cos(ry*rad), sy = Math.sin(ry*rad)
  return ([x,y,z]:Vector):Vector => {
    const h = sy*(sx*y + cx*z)
    return [x*cy+h, y*cx-z*sx, (sx*y+cx*z)*cy-x*sy]
  }
}
const faces = FACES.map(([x,y],i) => {
  const r = rotate(x,y)
  return { u:r([1,0,0]), v:r([0,1,0]), n:r([0,0,1]), dots:PIPS[i] }
})

export function drawDie(canvas:HTMLCanvasElement, rx:number, ry:number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const r = rotate(rx,ry)
  const scale = canvas.width/176
  ctx.resetTransform()
  ctx.clearRect(0,0,canvas.width,canvas.height)
  const front = faces.map(f => ({ u:r(f.u), v:r(f.v), n:r(f.n), dots:f.dots }))
    .filter(f => f.n[2] > .0001).sort((a,b) => a.n[2]-b.n[2])

  // Join the three visible faces into a rounded solid before painting the
  // inset lips. A round stroke on the projected inner cube rounds its corners.
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2)
  ctx.lineJoin = 'round'
  ctx.lineWidth = 21
  ctx.fillStyle = ctx.strokeStyle = '#ca2763'
  for (const {u,v,n} of front) {
    ctx.beginPath()
    for (const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]) ctx.lineTo(39*(n[0]+u[0]*x+v[0]*y),39*(n[1]+u[1]*x+v[1]*y))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  for (const {u,v,n,dots} of front) {
    ctx.setTransform(u[0]*scale,u[1]*scale,v[0]*scale,v[1]*scale,(88+46*n[0])*scale,(88+46*n[1])*scale)
    const gradient = ctx.createLinearGradient(-32,-44,23,42)
    const light = 57 + 9*n[2] - 10*n[1]
    gradient.addColorStop(0, 'hsl(346 100% ' + (light+9) + '%)')
    gradient.addColorStop(1, 'hsl(337 92% ' + (light-8) + '%)')
    ctx.beginPath()
    ctx.roundRect(-47,-47,94,94,13)
    ctx.fillStyle = gradient
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = '#ff8b9d'
    ctx.stroke()
    ctx.lineCap = 'round'
    ctx.lineWidth = 4
    ctx.strokeStyle = '#ffced6'
    ctx.beginPath()
    ctx.moveTo(-40,-23)
    ctx.quadraticCurveTo(-40,-40,-23,-40)
    ctx.lineTo(10,-40)
    ctx.stroke()
    for (const [x,y] of dots) {
      ctx.beginPath()
      ctx.arc(24*x,24*y-1.8,9.8,0,2*Math.PI)
      ctx.fillStyle = '#b42b72'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(24*x,24*y,9,0,2*Math.PI)
      ctx.fillStyle = '#fff9ea'
      ctx.fill()
    }
  }
}
