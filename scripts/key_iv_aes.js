const crypto = require('crypto')

const generateAESKey = () => {
  const key = crypto.randomBytes(32)
  return {
    key: key,
    base64Key: key.toString('base64'),
  }
}

const generateIV = () => {
  const iv = crypto.randomBytes(16)
  return {
    iv: iv,
    base64IV: iv.toString('base64'),
  }
}

const { key, base64Key } = generateAESKey()
const { iv, base64IV } = generateIV()

console.log('Key:', base64Key)
console.log('IV:', base64IV)
console.log(
  'Configurar las siguientes variables generadas en el Backend y el firmador de documentos'
)
console.log(
  'Nota: Estás variables no deben ser modificadas, caso contrario no se podrá desencriptar las contraseñas de los certificados p12'
)
