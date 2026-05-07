import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { PipeTransform, BadRequestException } from '@nestjs/common'

export class ExactFilesCountPipe implements PipeTransform<BufferedFile[]> {
  constructor(private readonly expectedCount: number) {}

  transform(files: BufferedFile[]) {
    if (!files || files.length !== this.expectedCount) {
      throw new BadRequestException(
        `Se requieren exactamente ${this.expectedCount} archivos.`
      )
    }
    return files
  }
}
