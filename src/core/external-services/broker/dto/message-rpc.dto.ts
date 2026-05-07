import dayjs from 'dayjs'

export enum tipoMessageRPC {
  SALUDO = 'SALUDO CLIENTE',
  SINCRONIZACION = 'SINCRONIZAR',
  RESPONDER = 'RESPUESTA',
  EXECUTE_SUCCESS = 'EJECUTADO_CORRECTAMENTE',
  EXECUTE_ERROR = 'ERROR_EJECUTAR',
}

export class MessageServerRPC {
  mensaje: MessageRPC
}

export class MessageRPC {
  header: headerRPC
  data: any
}

export class headerRPC {
  server: string
  date: string
  tipo: string
}

export const cabeceraRabbitmqRPC = (tipo: string) => {
  return {
    server: `${process.env.PRIVATE_RABBIT_KEY}`,
    date: dayjs().format('DD/MM/YYYY hh:mm:ss'),
    tipo: tipo ? tipo : tipoMessageRPC.SALUDO,
  }
}
