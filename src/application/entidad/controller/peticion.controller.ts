import { BaseController } from '@/common/base'
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger'

import { SesionAdministradorUnidad } from '@/common/decorators/sesion.decorator'
import { Transiciones } from '@/common/transitions/constants/constants'
import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import {
  FiltroPeticionDto,
  ActualizarPeticionDto,
  CrearPeticionDto,
  PeticionUuidDto,
  ServicioDto,
} from '../dtos'
import { EvaluadorExpresionService } from '../service/evaluador-expresion.service'
import { PeticionService } from '../service/peticion.service'
import { ExpresionDto, ServicioCifradoDto } from '../dtos/peticion.dto'
import { SkipThrottle, ThrottlerGuard } from '@nestjs/throttler'

@ApiTags('Peticiones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('peticiones')
@UseGuards(ThrottlerGuard)
export class PeticionController extends BaseController {
  constructor(
    private readonly peticionService: PeticionService,
    private readonly evaluadorExpresionService: EvaluadorExpresionService
  ) {
    super()
  }

  @ApiOperation({
    summary: 'Obtiene la lista de peticiones de una entidad',
  })
  @ApiQuery({ type: FiltroPeticionDto })
  @SkipThrottle()
  @Get()
  @SesionAdministradorUnidad()
  async listar(
    @Req() req: Request,
    @Query() filtroPeticionDto: FiltroPeticionDto
  ) {
    const resultado: any = await this.peticionService.listar(
      filtroPeticionDto,
      this.getSesionEntidad(req)
    )
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene la configuración de una petición',
  })
  @ApiParam({ name: 'idPeticion', type: PeticionUuidDto })
  @SkipThrottle()
  @Get('/:idPeticion')
  @SesionAdministradorUnidad()
  async obtenerPorId(@Param() params: PeticionUuidDto, @Req() req: Request) {
    const resultado = await this.peticionService.obtenerPorIdYEntidad(
      params.idPeticion,
      this.getEntidad(req)
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Crea la configuración de una petición' })
  @ApiBody({
    type: CrearPeticionDto,
  })
  @SkipThrottle()
  @Post()
  @SesionAdministradorUnidad()
  async crear(@Req() req: Request, @Body() peticionDto: CrearPeticionDto) {
    const sesion = this.getSesionEntidad(req)
    const resultado = await this.peticionService.crear(peticionDto, sesion)
    return this.successCreate(resultado)
  }

  @ApiOperation({
    summary: 'Actualiza los datos de configuración en una petición',
  })
  @ApiParam(PeticionUuidDto)
  @ApiBody({
    type: ActualizarPeticionDto,
  })
  @SkipThrottle()
  @Patch('/:idPeticion')
  @SesionAdministradorUnidad()
  async actualizar(
    @Req() req: Request,
    @Param() params: PeticionUuidDto,
    @Body() peticionDto: ActualizarPeticionDto
  ) {
    const resultado = await this.peticionService.actualizar(
      params.idPeticion,
      peticionDto,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Publica una petición',
  })
  @ApiParam(PeticionUuidDto)
  @SkipThrottle()
  @Patch('/:idPeticion/publicar')
  @SesionAdministradorUnidad()
  async publicar(@Req() req: Request, @Param() params: PeticionUuidDto) {
    const resultado = await this.peticionService.publicar(
      params.idPeticion,
      Transiciones.PUBLICAR,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Despublica una petición',
  })
  @ApiParam(PeticionUuidDto)
  @SkipThrottle()
  @Patch('/:idPeticion/despublicar')
  @SesionAdministradorUnidad()
  async despublicar(@Req() req: Request, @Param() params: PeticionUuidDto) {
    const resultado = await this.peticionService.despublicar(
      params.idPeticion,
      Transiciones.DESPUBLICAR,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Borra una petición ya existente de la lista',
  })
  @ApiParam(PeticionUuidDto)
  @SkipThrottle()
  @Patch('/:idPeticion/borrar')
  @SesionAdministradorUnidad()
  async borrar(@Req() req: Request, @Param() params: PeticionUuidDto) {
    const resultado = await this.peticionService.borrar(
      params.idPeticion,
      Transiciones.BORRAR,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Ejecuta la petición de acuerdo a una configuración',
  })
  @Post('/ejecutar')
  @ApiBody({ type: ServicioDto })
  @SesionAdministradorUnidad()
  async ejecutarPeticion(
    @Req() req: Request,
    @Body() servicioDto: ServicioDto
  ) {
    const resultado = await this.peticionService.ejecutarPeticion(
      this.getEntidad(req),
      servicioDto
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Ejecuta una petición con cifrado híbrido',
  })
  @Post('/ejecutar-cifrado')
  @ApiBody({ type: ServicioCifradoDto })
  @SesionAdministradorUnidad()
  async ejecutarPeticionCifrado(
    @Req() req: Request,
    @Body() servicioDto: ServicioCifradoDto
  ) {
    const resultado = await this.peticionService.ejecutarPeticionCifrado(
      this.getEntidad(req),
      servicioDto
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Evalua la petición de acuerdo a una configuración',
  })
  @ApiBody({ type: ExpresionDto })
  @SkipThrottle()
  @Post('/evaluar')
  async evaluarExpresion(@Body() body: ExpresionDto) {
    const resultado = await this.evaluadorExpresionService.evaluarExpresion(
      body.expresion,
      body.contexto
    )
    return this.success(resultado)
  }
}
