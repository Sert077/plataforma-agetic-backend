export function insertarValoresATemplate(
  template: string,
  values: Record<string, any>
): string {
  return template.replace(/\{\{(.*?)\}\}/g, (_, key) => {
    return key.trim() in values ? values[key.trim()] : `Sin dato`
  })
}
