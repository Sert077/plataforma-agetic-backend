import { AppMineType } from '../files/app-mine-type'

export interface BufferedFile {
  fieldname?: string
  originalname: string
  encoding: string
  mimetype: AppMineType
  buffer: Buffer | string
  size: number
}

export interface HasFile {
  file: Buffer | string
}

export interface StoredFileMetadata {
  id: string
  name: string
  encoding: string
  mimetype: AppMineType
  size: number
  updatedAt: Date
  fileSrc?: string
}

export interface StoredFile extends HasFile, StoredFileMetadata {}
