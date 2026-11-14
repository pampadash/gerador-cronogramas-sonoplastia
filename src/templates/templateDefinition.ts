/** Contrato estrutural compartilhado. Regras declarativas serao ampliadas em etapas posteriores. */
export type BlockKind =
  | 'fixed'
  | 'text'
  | 'hymn'
  | 'hymn-group'
  | 'music-message'
  | 'announcements'

export type FieldDefinition = {
  id: string
  label: string
  required: boolean
  placeholder?: string
  defaultValue?: string
}

export type BlockDefinition = {
  id: string
  title: string
  kind: BlockKind
  required: boolean
  removableInCopy?: boolean
  protectedValues?: string[]
  maxItems?: number
  fields?: FieldDefinition[]
}

/** O ID e generico; os modelos oficiais podem restringi-lo aos seus IDs. */
export type TemplateDefinition<TId extends string = string> = {
  id: TId
  name: string
  description: string
  blocks: BlockDefinition[]
}
