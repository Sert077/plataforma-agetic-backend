import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '@/app.module'
import { Messages } from '@/common/constants/response-messages'

describe('DashboardController (e2e)', () => {
  let app: INestApplication
  // Seteo de token para pruebas
  const tokenSolicitante = 'tokenSolicitante'
  const tokenEntidad = 'tokenEntidad'
  const tokenOperador = 'tokenOperador'
  const tokenSupervisor = 'tokenSupervisor'

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = moduleFixture.createNestApplication()
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  it('/listar (GET)', () => {
    return request(app.getHttpServer())
      .get('/dashboard/listar')
      .set('Authorization', `Bearer ${tokenSolicitante}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.finalizado).toBeTruthy()
        expect(res.body.mensaje).toBe(Messages.SUCCESS_DEFAULT)
      })
  })

  it('/entidad (GET)', () => {
    return request(app.getHttpServer())
      .get('/dashboard/entidad?fecha=2025-09-30T14:37:27.686Z')
      .set({
        Authorization: 'Bearer ' + tokenEntidad,
        Accept: 'application/json',
      })
      .expect(200)
      .expect((res) => {
        expect(res.body.finalizado).toBeTruthy()
        expect(res.body.mensaje).toBe(Messages.SUCCESS_DEFAULT)
      })
  })

  it('/operador (GET)', () => {
    return request(app.getHttpServer())
      .get('/dashboard/operador?fecha=2025-09-30T14:37:27.686Z')
      .set('Authorization', `Bearer ${tokenOperador}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.finalizado).toBeTruthy()
        expect(res.body.mensaje).toBe(Messages.SUCCESS_DEFAULT)
      })
  })

  it('/supervisor (GET)', () => {
    return request(app.getHttpServer())
      .get('/dashboard/supervisor?fecha=2025-09-30T14:37:27.686Z')
      .set('Authorization', `Bearer ${tokenSupervisor}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.finalizado).toBeTruthy()
        expect(res.body.mensaje).toBe(Messages.SUCCESS_DEFAULT)
      })
  })
})
