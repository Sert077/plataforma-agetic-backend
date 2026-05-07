import { Test, TestingModule } from '@nestjs/testing'
import { BadRequestException } from '@nestjs/common'
import * as Forge from 'node-forge'
import { CifradorHibridoService } from './cifrador-hibrido.service'
import { RefDto } from '../dtos/cifrado.dto'

describe('CifradorHibridoService', () => {
  let service: CifradorHibridoService
  let keypair: { privateKeyPem: string; publicKeyPem: string }

  // 🔹 RefDto falso para pruebas
  const mockRefDto: RefDto = {
    idSolicitud: 'solicitud-123',
    codTramite: 'TRM-01',
    nroTramite: '0001',
    usuario: 'tester',
    idEntidadConsumidora: 'entidad-xyz',
    personas: [],
  }

  beforeAll(() => {
    // Generar llaves RSA para pruebas
    const keypairForge = Forge.pki.rsa.generateKeyPair(2048)
    keypair = {
      privateKeyPem: Forge.pki.privateKeyToPem(keypairForge.privateKey),
      publicKeyPem: Forge.pki.publicKeyToPem(keypairForge.publicKey),
    }
  })

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CifradorHibridoService],
    }).compile()

    service = module.get<CifradorHibridoService>(CifradorHibridoService)
  })

  it('debe firmar y verificar correctamente', () => {
    const objeto = { test: 'valor' }
    const firma = service.firmar(keypair.privateKeyPem, objeto)
    const verificado = service.verificar(keypair.publicKeyPem, objeto, firma)
    expect(typeof firma).toBe('string')
    expect(verificado).toBe(true)
  })

  it('debe retornar false si la verificación falla', () => {
    const objeto = { test: 'valor' }
    const firma = service.firmar(keypair.privateKeyPem, objeto)
    const verificado = service.verificar(
      keypair.publicKeyPem,
      { test: 'otro' },
      firma
    )
    expect(verificado).toBe(false)
  })

  it('debe cifrar y descifrar correctamente', () => {
    const datos = 'Texto secreto'
    const config = {
      ref: mockRefDto, // 🔹 Se usa el mock válido
      publicKeyPem: keypair.publicKeyPem,
      myPrivateKeyPem: keypair.privateKeyPem,
    }
    const cifrado = service.cifrar(datos, config)
    expect(cifrado.bodyIop).toBeDefined()
    expect(cifrado.firma).toBeDefined()
    const descifrado = service.descifrar(
      cifrado.bodyIop.dat,
      keypair.privateKeyPem
    )
    expect(descifrado).toBe(datos)
  })

  it('debe lanzar BadRequestException si falla el cifrado', () => {
    const datos = 'Texto secreto'
    const config = {
      ref: mockRefDto,
      publicKeyPem: 'clave_invalida',
      myPrivateKeyPem: keypair.privateKeyPem,
    }
    expect(() => service.cifrar(datos, config)).toThrow(BadRequestException)
  })

  it('debe lanzar BadRequestException si falla el descifrado', () => {
    const dat = {
      datos: 'datos_invalidos',
      llave: 'llave:invalida:invalida',
    }
    expect(() => service.descifrar(dat, keypair.privateKeyPem)).toThrow(
      BadRequestException
    )
  })
})
