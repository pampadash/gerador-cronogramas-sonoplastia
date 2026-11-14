/** Contrato estrutural compartilhado para modelos de cronograma. */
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

/** Regras literais de saída; nenhuma propriedade executa código. */
export type BlockFormatting = {
  /** Marcador literal, incluindo espaços desejados. */
  marker?: string
  punctuation?: string
  boldLabel?: boolean
  valuePosition?: 'inline' | 'new-line'
  valuePrefix?: string
  emptyValue?: string
  secondaryEmptyValue?: string
  /** Só oculta blocos opcionais; listas são vazias quando não têm itens. */
  hideWhenEmpty?: boolean
  itemMarker?: string
  itemLabel?: string
  itemSeparator?: string
  linkMarker?: string
  linkPrefix?: string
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
  formatting?: BlockFormatting
  /** Exibe o bloco quando a lista indicada possui itens. */
  visibleWhenItemsIn?: string
}

/** O ID é genérico; os modelos oficiais podem restringi-lo aos seus IDs. */
export type TemplateDefinition<TId extends string = string> = {
  id: TId
  name: string
  description: string
  headerName?: string
  blocks: BlockDefinition[]
}
