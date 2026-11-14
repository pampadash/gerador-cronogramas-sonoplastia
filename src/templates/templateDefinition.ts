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
  inputType?: 'text' | 'url'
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
  /** Blocos omitidos junto a este bloco, sem apagar valores. */
  removeTogetherWith?: string[]
}

/** O ID é genérico; os modelos oficiais podem restringi-lo aos seus IDs. */
export type TemplateDefinition<TId extends string = string> = {
  id: TId
  name: string
  description: string
  headerName?: string
  blocks: BlockDefinition[]
}

/** Expande omissões sem alterar os IDs explícitos nem o conteúdo armazenado. */
export function expandRemovedBlockIds(blocks: ReadonlyArray<Pick<BlockDefinition, 'id' | 'removeTogetherWith'>>, removedBlockIds: readonly string[]): Set<string> {
  const removed = new Set(removedBlockIds)
  const queue = [...removed]
  const byId = new Map(blocks.map(block => [block.id, block]))
  for (let i = 0; i < queue.length; i++) {
    for (const id of byId.get(queue[i])?.removeTogetherWith ?? []) {
      if (!removed.has(id)) { removed.add(id); queue.push(id) }
    }
  }
  return removed
}
