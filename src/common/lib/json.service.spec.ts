import { JSONService } from './json.service'

describe('JSONService', () => {
  describe('buscarParametro', () => {
    it('debe devolver el valor si está en el objeto de primer nivel', () => {
      const obj = { rol: 'admin', id: 1 }
      const result = JSONService.buscarParametro(obj, 'rol')
      expect(result).toBe('admin')
    })

    it('debe devolver null si el parámetro no existe', () => {
      const obj = { usuario: { id: 1, rol: 'admin' } }
      const result = JSONService.buscarParametro(obj, 'roles')
      expect(result).toBeNull()
    })

    it('debe devolver null si no existe el parámetro', () => {
      const obj = { usuario: { id: 1 } }
      const result = JSONService.buscarParametro(obj, 'rol')
      expect(result).toBeNull()
    })

    it('debería encontrar el parámetro en un objeto anidado', () => {
      const obj = {
        user: {
          perfil: {
            correo: 'correo@test.com',
          },
        },
      }
      const result = JSONService.buscarParametro(obj, 'correo')

      expect(result).toBe('correo@test.com')
    })

    it('debería encontrar el parámetro en un array de objetos', () => {
      const obj = {
        items: [{ id: 1 }, { id: 2, valor: 'ok' }],
      }
      const result = JSONService.buscarParametro(obj, 'valor')
      expect(result).toBe('ok')
    })
  })

  describe('buscarParametros', () => {
    it('debe devolver todos los valores de un parámetro en el nivel raíz', () => {
      const obj = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Perez',
        nombre2: 'Carlos',
      }
      const result = JSONService.buscarParametros(obj, 'nombre')
      expect(result).toEqual(['Juan'])
    })

    it('debe devolver todos los valores de un parámetro dentro de objetos anidados', () => {
      const obj = {
        usuario: { nombre: 'Juan', direccion: { nombre: 'Casa' } },
      }
      const result = JSONService.buscarParametros(obj, 'nombre')
      expect(result).toEqual(['Juan', 'Casa'])
    })

    it('debe devolver todos los valores de un parámetro dentro de arrays', () => {
      const obj = {
        usuarios: [
          { id: 1, nombre: 'Juan' },
          { id: 2, nombre: 'Ana' },
          { id: 3, nombre: 'Luis' },
        ],
      }
      const result = JSONService.buscarParametros(obj, 'nombre')
      expect(result).toEqual(['Juan', 'Ana', 'Luis'])
    })

    it('debe retornar un array vacío si no encuentra coincidencias', () => {
      const obj = { id: 1, apellido: 'Perez' }
      const result = JSONService.buscarParametros(obj, 'nombre')
      expect(result).toEqual([])
    })
  })
})
