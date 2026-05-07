import { BadRequestException } from '@nestjs/common'
import { UrlValidacionService } from './url-validacion.service'
import { Messages } from '@/common/constants/response-messages'

describe('UrlValidacionService', () => {
  describe('isValidUrl', () => {
    it('devuelve true para una URL válida con http', () => {
      expect(UrlValidacionService.isValidUrl('http://example.com')).toBe(true)
    })

    it('devuelve true para una URL válida con https', () => {
      expect(UrlValidacionService.isValidUrl('https://example.com')).toBe(true)
    })

    it('devuelve false para una URL sin protocolo', () => {
      expect(UrlValidacionService.isValidUrl('example.com')).toBe(false)
    })

    it('devuelve false para undefined', () => {
      expect(UrlValidacionService.isValidUrl(undefined)).toBe(false)
    })
  })

  describe('validateUrl', () => {
    it('no lanza error para una URL válida', () => {
      expect(() =>
        UrlValidacionService.validateUrl('https://example.com')
      ).not.toThrow()
    })

    it('lanza BadRequestException para URL inválida', () => {
      expect(() => UrlValidacionService.validateUrl('invalid-url')).toThrow(
        new BadRequestException(Messages.INVALID_BASE_URL)
      )
    })
  })

  describe('validateUrls', () => {
    const baseUrl = 'https://example.com'

    it('no lanza error con base y recurso válidos', () => {
      expect(() =>
        UrlValidacionService.validateUrls(baseUrl, '/api/recurso')
      ).not.toThrow()
    })

    it('lanza error si urlBase es inválida', () => {
      expect(() =>
        UrlValidacionService.validateUrls('bad-base', '/api/recurso')
      ).toThrow(new BadRequestException(Messages.INVALID_BASE_URL))
    })

    it('no lanza error si urlEstado es válido', () => {
      expect(() =>
        UrlValidacionService.validateUrls(
          baseUrl,
          '/api/recurso',
          '/api/status'
        )
      ).not.toThrow()
    })
  })
})
