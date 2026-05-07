import { RouterDto } from '../dto/router.dto'

export abstract class Broker {
  publish: (router: RouterDto, message: any) => void
  registerQueue: (router: RouterDto) => void
  request: (router: RouterDto, message: any) => void
}
