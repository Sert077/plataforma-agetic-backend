// src/app.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing'
import { AppController } from './app.controller'
import { ConfigModule } from '@nestjs/config'
import { UsuarioService } from './core/usuario/service/usuario.service'

describe('App controller', () => {
  let controller: AppController

  const usuarioServiceMock = {
    existeUsuario: jest.fn().mockResolvedValue(true),
    listar: jest.fn().mockResolvedValue([{ id: '1' }]),
  }

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot()],
      controllers: [AppController],
      providers: [{ provide: UsuarioService, useValue: usuarioServiceMock }],
    }).compile()

    controller = module.get<AppController>(AppController)
  })

  it('[listar] Debería devolver el status', async () => {
    const res = await controller.verificarEstado()

    expect(usuarioServiceMock.existeUsuario).toHaveBeenCalled()

    expect(res).toEqual(
      expect.objectContaining({
        estado: expect.any(String),
        hora: expect.any(Number),
        entorno: 'test',
        configurado: true,
        servicio: expect.any(String),
        version: expect.any(String),
      })
    )
  })
})
