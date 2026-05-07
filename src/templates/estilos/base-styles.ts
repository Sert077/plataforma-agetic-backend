export class BaseStyles {
  static objectToCss(styles: Record<string, any>) {
    return Object.entries(styles)
      .map(
        ([property, value]) =>
          `${property
            .replace(/([a-z])([A-Z])/g, '$1-$2')
            .toLowerCase()}: ${value};`
      )
      .join(' ')
  }
  static body() {
    const styles = {
      margin: '0 auto',
      display: 'flex',
      justifyContent: 'center',
      font,
    }
    return this.objectToCss(styles)
  }
  static codeBox() {
    const styles = {
      borderSpacing: '0',
      borderCollapse: 'collapse',
      direction: 'ltr',
      font,
      background: color.bgCode,
      textDecoration: 'none',
      color: color.code,
      fontWeight: 'bold',
      padding: '14px 25px',
      fontSize: '35px',
      display: display.inlineBlock,
      borderRadius: rounded.md,
    }
    return this.objectToCss(styles)
  }

  static container() {
    const styles = {
      width: '100%',
      height: '100%',
      background: `${color.bgContainer} 0% 0% no-repeat padding-box`,
      font,
      opacity: 1,
      alignItems: 'center',
      alignContent: 'center',
      marginLeft: 'auto',
      marginRight: 'auto',
      justifyContent: 'center',
      textAlign: 'center',
      paddingLeft: '10px',
      paddingRight: '10px',
    }
    return this.objectToCss(styles)
  }

  static bodyBox() {
    const styles = {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      textAlign: 'center',
      display: display.flex,
      alignItems: 'center',
      alignContent: 'center',
      marginLeft: 'auto',
      marginRight: 'auto',
      paddingTop: '40px',
    }
    return this.objectToCss(styles)
  }
  static containMail() {
    const styles = {
      minWidth: '50%',
      minHeight: '200px',
      padding: '30px 40px 20px 40px',
      margin: 'auto',
      marginUp: '10vh',
      background: '#ffffff 0% 0% no-repeat padding-box',
      opacity: 1,
      borderRadius: '10px',
    }

    return this.objectToCss(styles)
  }
  static logoPlataforma() {
    const styles = {
      textAlign: 'center',
      marginLeft: 'auto',
      marginRight: 'auto',
    }
    return this.objectToCss(styles)
  }

  static mailText() {
    const styles = {
      boderSpacing: '0',
      borderCollapse: 'collapse',
      color: '#222',
      direction: 'ltr',
      font,
      textAlign: 'justify',
    }
    return this.objectToCss(styles)
  }

  static footerSection() {
    const styles = {
      textAlign: 'center',
      justifyContent: 'center',
      width: '100%',
      height: '100%',
      alignContent: 'center',
      alignItems: 'center',
      marginLeft: 'auto',
      marginRight: 'auto',
    }
    return this.objectToCss(styles)
  }

  static logoAgetic() {
    const styles = {
      textAlign: 'center',
      marginLeft: 'auto',
      marginRight: 'auto',
    }
    return this.objectToCss(styles)
  }

  static footerInfo() {
    const styles = {
      borderSpacing: '0',
      borderCollapse: 'collapse',
      direction: 'ltr',
      font,
      textAlign: 'center',
      color: '#989898',
      fontSize: '12px',
      maxWidth: '250px',
      marginLeft: 'auto',
      marginRight: 'auto',
    }
    return this.objectToCss(styles)
  }

  static buttonLink() {
    const styles = {
      boxSizing: 'border-box',
      display: display.inlineBlock,
      textDecoration: 'none',
      '-webkit-text-size-adjust': 'none',
      textAlign: 'center',
      color: color.white,
      overflowWrap: 'break-word',
      wordWrap: 'break-word',
      background: `${color.secondary} 0% 0% no-repeat padding-box`,
      borderRadius: '10px',
    }
    return this.objectToCss(styles)
  }
  static link() {
    const styles = {
      color: color.secondary,
    }
    return this.objectToCss(styles)
  }
}

export const width = {
  0: '0px',
  '0.5': '0.125rem',
  1: '0.25rem',
  '1.5': '0.375rem',
  2: '0.5rem',
  '2.5': '0.625rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  7: '1.75rem',
  8: '2rem',
  9: '2.25rem',
  10: '2.5rem',
  full: '100%',
}

export const rounded = {
  sm: width[0.5],
  md: width[1.5],
  lg: width[2],
  xl: width[3],
  '2xl': width[4],
}

export const fontSize = {
  xs: '12px',
  sm: '14px',
  md: '16px',
  lg: '18px',
  xl: '20px',
}

export const fontWeight = {
  bold: 'bold',
  semibold: 'semi-bold',
}

export const color = {
  black: '#000000',
  white: '#ffffff',
  bgCode: '#efefef',
  bgContainer: '#f7f7f7',
  primary: '#3C5BAA',
  secondary: '#091f92',
  error: '#BA1B1B',
  neutral: '#FAFAFA',
  accent: '#E8F2FB',
  code: '#383838',
}

export const display = {
  block: 'block',
  flex: 'flex',
  inline: 'inline',
  inlineBlock: 'inline-block',
  inlineFlex: 'inline-flex',
  none: 'none',
  grid: 'grid',
}

export const fontFamily = {
  base: 'small/1.5 Arial, Helvetica, sans-serif',
  sans: 'sans-serif',
  serif: 'serif',
  monospace: 'monospace',
  helvetica: 'Helvetica',
  montserrat: 'Montserrat',
}

export const font = `small/1.5 '${fontFamily.montserrat}', ${fontFamily.sans}`
