import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common'

@Injectable()
export class MaxFilesPipe implements PipeTransform {
  constructor(private readonly maxFiles: number) {}

  transform(value: any) {
    if (Array.isArray(value) && value.length > this.maxFiles) {
      throw new BadRequestException(
        `Solo se permite ${this.maxFiles} archivos como maximo.`
      )
    }
    return value
  }
}
