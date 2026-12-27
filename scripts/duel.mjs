import { preview } from 'vite'
import { networkInterfaces } from 'node:os'
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'

if (!existsSync('dist/duelo.html')) {
  console.error('Primero compila HARQ con npm run build.')
  process.exit(1)
}
const addresses = Object.entries(networkInterfaces())
  .flatMap(([name, list]) => (list ?? []).map(info => ({ ...info, name })))
  .filter(n => n.family === 'IPv4' && !n.internal && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address))
  .sort((a,b) => Number(/wi-?fi|wlan/i.test(b.name)) - Number(/wi-?fi|wlan/i.test(a.name)))
const host = process.argv.includes('--local') ? '127.0.0.1' : addresses[0]?.address ?? '127.0.0.1'
const server = await preview({ preview: { host, port: 4179, strictPort: false, cors: false } })
const url = 'http://' + host + ':' + server.httpServer.address().port + '/duelo.html'
console.log('\nHARQ · Duelo de Reinos\n')
if (host === '127.0.0.1') console.log('Modo local. Conecta el ordenador a tu Wi-Fi y reinicia el juego para usar dos móviles.')
else {
  console.log('Desde la misma red Wi-Fi, abre este enlace en el móvil o escanea el código.')
  // npm ships a QR printer on many platforms. The URL also works without it.
  try {
    const fromNpm = createRequire(process.env.npm_execpath)
    const qr = fromNpm('qrcode-terminal')
    qr.generate(url, { small: true })
    const Matrix = fromNpm('qrcode-terminal/vendor/QRCode')
    const matrix = new Matrix(-1, qr.error)
    matrix.addData(url)
    matrix.make()
    const size = matrix.getModuleCount() + 8
    const path = matrix.modules.map((row,y) => row.map((dark,x) => dark ? 'M'+(x+4)+' '+(y+4)+'h1v1h-1z' : '').join('')).join('')
    mkdirSync('tmp', { recursive: true })
    writeFileSync('tmp/duelo-qr.svg','<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 '+size+' '+size+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="'+path+'"/></svg>')
  } catch { /* Optional, e.g. when started directly with node. */ }
}
console.log('\n' + url + '\n\nBatalla → Crear sala privada. Usa el código en el otro móvil.')
console.log('Mantén abierta esta ventana. Pulsa Ctrl+C para cerrar el servidor.\n')
