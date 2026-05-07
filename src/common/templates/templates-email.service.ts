export class TemplateEmailService {
  static armarPlantillaActivacionCuenta(
    url: string,
    usuario: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    contrasena: string
  ) {
    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Plataforma de Trámites del Estado</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                background-color: #f4f4f9;
                color: #333;
                margin: 0;
                padding: 0;
            }
            .container {
                width: 100%;
                max-width: 640px;
                margin: 10vh auto;
                background-color: #fff;
                box-shadow: 0 0 10px rgba(0,0,0,0.1);
                padding: 20px;
                border-radius: 8px;
            }
            h1 {
                color: #255EA6;
                text-align: center;
            }
            p {
                font-size: 16px;
                line-height: 1.5;
            }
            a {
                color: #255EA6;
                text-decoration: none;
            }
            .credentials {
                background-color: #f9f9f9;
                padding: 10px;
                border-radius: 5px;
                margin-top: 20px;
            }
            ul {
                list-style-type: none;
                padding: 0;
            }
            li {
                margin: 10px 0;
            }
            .footer {
                text-align: center;
                margin-top: 20px;
                font-size: 14px;
                color: #777;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Plataforma de Trámites del Estado</h1>
            <p>Hola ${usuario} tu cuenta ha sido activada exitasamente</p>
            <p>Puedes ingresar a la plataforma desde el siguiente enlace:</p>
            <p><a href=" ${url}">${url}</a></p>
            
            <div class="footer">
                <p>Plataforma de trámites del Estado - AGETIC.</p>
            </div>
        </div>
    </body>
    </html>   
    `
  }

  static armarPlantillaBloqueoCuenta(url: string) {
    return `
      <!DOCTYPE html>
      <html lang='es'>
        <head>
          <meta charset='UTF-8'>
          <style>
            .container {
              width: 100%;
              max-width: 640px;
              margin-top: 10vh;
            }
          </style>
          <title>Desbloquear cuenta</title>
        </head>
        <body>
          <div class='container'>
            Tu cuenta ha sido bloqueada temporalmente por muchos intentos fallidos de inicio de sesión.<br/>
            Para desbloquear tu cuenta haz clic en la siguiente url: <a href='${url}'>${url}</a><br/>
          </div>
        </body>
      </html>
    `
  }

  static armarPlantillaRecuperacionCuenta(url: string) {
    return `
      <!DOCTYPE html>
      <html lang='es'>
        <head>
          <meta charset='UTF-8'>
          <style>
            .container {
              width: 100%;
              max-width: 640px;
              margin-top: 10vh;
            }
          </style>
          <title>Recupera de cuenta</title>
        </head>
        <body>
          <div class='container'>
            
            Para recuperar tu cuenta haz clic en la siguiente url: <a href='${url}'>${url}</a><br/>
          </div>
        </body>
      </html>
    `
  }

  static armarPlantillaActivacionCuentaManual(url: string) {
    return `
      <!DOCTYPE html>
      <html lang='es'>
        <head>
          <meta charset='UTF-8'>
          <style>
            .container {
              width: 100%;
              max-width: 640px;
              margin-top: 10vh;
            }
          </style>
          <title>Activación de cuenta</title>
        </head>
        <body>
          <div class='container'>
            
            Para activar tu cuenta haz clic en la siguiente url: <a href='${url}'>${url}</a><br/>
          </div>
        </body>
      </html>
    `
  }

  static armarPlantillaMensajePTC(
    contenido: string,
    nombreTramite: string,
    nombreEntidad: string,
    imagenLogo: string,
    logoAgetic: string
  ) {
    return `
      <!doctype html>
      <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <title>Plataforma de Certificación</title>
        </head>
        <body>
          <div class="container">
            <div
              style="
                width: 100%;
                height: 100%;
                background: #f7f7f7 0% 0% no-repeat padding-box;
                font:
                  small/1.5 'Montserrat',
                  sans-serif;
                opacity: 1;
                margin-left: auto;
                margin-right: auto;
                text-align: center;
                padding-left: 10px;
                padding-right: 10px;
              "
            >
              <div
                style="
                  width: 100%;
                  height: 100%;
                  text-align: center;
                  display: flex;
                  margin-left: auto;
                  margin-right: auto;
                  padding-top: 40px;
                  padding-bottom: 40px;
                "
              >
                <div
                  style="
                    min-width: 50%;
                    min-height: 200px;
                    padding: 30px 40px 20px 40px;
                    margin: auto;
                    background: #ffffff 0% 0% no-repeat padding-box;
                    opacity: 1;
                    border-radius: 10px;
                  "
                >
                  <div
                    style="text-align: center; margin-left: auto; margin-right: auto"
                  >
                  ${
                    imagenLogo === ''
                      ? ''
                      : `
                      <img
                        src="data:image/png;base64,${imagenLogo}"
                        alt="Logo"
                        width="100"
                        height="80"
                        style="display:block; margin:0 auto; max-height:80px; max-width:100%; height:auto; width:auto; margin-bottom: 16px"
                      />
                  `
                  }
                    <h2 style="font-size: 1.5em; margin-top: 2px">
                      Trámite: ${nombreTramite}
                    </h2>
                  </div>
                  <div
                    style="
                      border-collapse: collapse;
                      color: #222;
                      direction: ltr;
                      font:
                        small/1.5 'Montserrat',
                        sans-serif;
                      text-align: justify;
                    "
                  >
                    ${contenido}
                  </div>
                  <div
                    style="
                      display: flex;
                      align-items: center;
                      justify-content: space-between;
                      margin-top: 20px;
                      padding: 20px 10px;
                      background: #ffffff 0% 0% no-repeat padding-box;
                      border-radius: 10px;
                    "
                  >
                    ${
                      logoAgetic === ''
                        ? ''
                        : `
                      <img
                        src="data:image/png;base64,${logoAgetic}"
                        width="auto"
                        height="40px"
                        data-image-whitelisted=""
                        class="CToWUd"
                        data-bit="iit"
                      />
                    `
                    }
                    <h3 style="font-size: 1em; margin: 0; text-align: right; font-weight: normal; text-transform: uppercase;">
                      ${nombreEntidad}
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </body>
      </html>

      `
  }
}
