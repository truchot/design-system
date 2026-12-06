"use client"

import * as React from "react"
import { ChevronDown, Variable } from "../icons"

import { ModuleIcon } from "../display/module-icon"
import { Button } from "../primitives/button"
import { cn } from "../utils"
import { useIsMobile } from "../utils/hooks/use-mobile"
import { Command, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "./command"
import { FLOATING_TOOLBAR_MENU_OFFSET } from "./floating-toolbar"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./sheet"

export interface VariableMenuItem {
  key: string
  label: string
  /** Titre de la section où l'entrée se range (« Vos formules ») ; sans titre, en tête du menu. */
  group?: string
}

interface VariableMenuSection {
  title: string | undefined
  items: VariableMenuItem[]
}

/** Les entrées par section, dans l'ordre de leur première apparition ; celles sans titre d'abord. */
function sectionsOf(variables: readonly VariableMenuItem[]): VariableMenuSection[] {
  const sections: VariableMenuSection[] = [{ title: undefined, items: [] }]
  for (const variable of variables) {
    let section = sections.find((candidate) => candidate.title === variable.group)
    if (!section) {
      section = { title: variable.group, items: [] }
      sections.push(section)
    }
    section.items.push(variable)
  }
  return sections.filter((section) => section.items.length > 0)
}

/** Une action du menu qui n'insère pas une variable : « Créer une formule personnalisée ». */
export interface VariableMenuAction {
  label: string
  icon?: React.ComponentType<{ className?: string }>
  onSelect: () => void
}

/** Un texte sans accents ni majuscules, pour chercher « heu » dans « Nombre d’heures ». */
function folded(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/’/g, "'")
    .toLowerCase()
}

export interface VariableMenuProps {
  variables: readonly VariableMenuItem[]
  onSelect: (key: string) => void
  /** Actions montrées en tête du menu, avant les variables. */
  actions?: readonly VariableMenuAction[]
  /** Affiche la clé `{{clé}}` sous le libellé, quand le texte enregistré la montre. */
  showKeys?: boolean
}

/**
 * Menu « Variables » d'une barre d'outils d'éditeur : la liste des données
 * dynamiques qu'un modèle peut insérer, par leur libellé, avec une recherche.
 * Les entrées qui portent un `group` se rangent sous son titre, après les
 * autres. Les `actions` (créer une formule) restent en bas, hors du défilement. Sur un écran
 * large, la liste s'ouvre sous le bouton ; sur un téléphone, dans un tiroir
 * en bas de l'écran. C'est la même liste, présentée de la même façon.
 */
export function VariableMenu(props: VariableMenuProps) {
  // Sur un téléphone, une liste sous le bouton est petite et long à parcourir : un tiroir en bas.
  const phone = useIsMobile()
  const [open, setOpen] = React.useState(false)
  const list = <VariableList {...props} onDone={() => setOpen(false)} />
  const trigger = (
    <Button type="button" size="sm" variant="ghost" className="h-8 gap-1.5 px-2 text-xs font-normal">
      <Variable className="size-3.5" />
      Variables
      <ChevronDown className="size-3 opacity-50" />
    </Button>
  )

  if (phone) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent
          side="bottom"
          aria-describedby={undefined}
          // Le texte ou la formule gardent la main une fois le tiroir fermé.
          onCloseAutoFocus={(event) => event.preventDefault()}
          // La croix du tiroir : une cible de 40 px, à 12 px du haut et du bord, comme le titre.
          className="z-[70] max-h-[85dvh] gap-0 rounded-t-2xl border-toolbar-border bg-popover text-popover-foreground [&>button:last-child]:top-3 [&>button:last-child]:right-3 [&>button:last-child]:size-10"
        >
          {/* Le même espace de 12 px tout autour de l’en-tête, aligné sur la recherche et les entrées. */}
          <SheetHeader className="p-3 lg:p-3">
            <SheetTitle className="flex h-10 items-center gap-3 pr-12 text-base font-medium">
              <ModuleIcon icon={Variable} size="lg" />
              Variables
            </SheetTitle>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col pb-[env(safe-area-inset-bottom)]">{list}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={FLOATING_TOOLBAR_MENU_OFFSET}
        aria-label="Variables"
        // Le texte ou la formule gardent la main une fois la liste fermée.
        onCloseAutoFocus={(event) => event.preventDefault()}
        className="flex max-h-80 w-72 flex-col overflow-hidden border-toolbar-border p-0"
      >
        {list}
      </PopoverContent>
    </Popover>
  )
}

/** Si l'élément défile : son contenu dépasse sa hauteur. Remesuré quand il change de taille ou de contenu. */
function useOverflows(ref: React.RefObject<HTMLElement | null>, contentKey: unknown): boolean {
  const [overflows, setOverflows] = React.useState(false)
  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => setOverflows(element.scrollHeight > element.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, contentKey])
  return overflows
}

/** La recherche, les actions et les variables par section : le contenu du menu comme du tiroir. */
function VariableList({ variables, onSelect, actions = [], showKeys = false, onDone }: VariableMenuProps & { onDone: () => void }) {
  const [query, setQuery] = React.useState("")
  const wanted = folded(query.trim())
  const sections = sectionsOf(wanted === "" ? variables : variables.filter((variable) => folded(variable.label).includes(wanted)))
  const listRef = React.useRef<HTMLDivElement>(null)
  const overflows = useOverflows(listRef, wanted)
  const choose = (run: () => void) => {
    onDone()
    run()
  }

  const actionGroup = actions.length > 0 && (
    <CommandGroup>
      {actions.map((action) => (
        <CommandItem
          key={action.label}
          value={`action:${action.label}`}
          data-variable-action=""
          onSelect={() => choose(action.onSelect)}
          className="min-h-10 text-base font-medium md:text-sm"
        >
          {action.icon && <action.icon className="size-3.5" />}
          {action.label}
        </CommandItem>
      ))}
    </CommandGroup>
  )
  const results =
    sections.length === 0 ? (
      <p className="px-2 py-3 text-sm text-muted-foreground">Aucune variable ne correspond.</p>
    ) : (
      sections.map((section, index) => (
        <React.Fragment key={section.title ?? ""}>
          {index > 0 && <CommandSeparator className="mx-0 my-1" />}
          <CommandGroup
            heading={
              section.title === undefined ? undefined : (
                <span data-variable-section="" className="text-xs text-muted-foreground">
                  {section.title}
                </span>
              )
            }
          >
            {section.items.map((variable) => (
              <CommandItem
                key={variable.key}
                value={variable.key}
                onSelect={() => choose(() => onSelect(variable.key))}
                className="min-h-10 flex-col items-start justify-center gap-0.5 text-base md:text-sm"
              >
                <span>{variable.label}</span>
                {showKeys && <span className="font-mono text-xs text-muted-foreground">{`{{${variable.key}}}`}</span>}
              </CommandItem>
            ))}
          </CommandGroup>
        </React.Fragment>
      ))
    )

  return (
    // Le filtre est le nôtre : sans accents ni majuscules, sur le libellé seul.
    <Command shouldFilter={false} label="Rechercher une variable" className="min-h-0 flex-1 bg-transparent">
      {/* Une rangée de recherche haute, comme l'action du bas : une cible facile au doigt ; ses traits vont d'un bord à l'autre. */}
      <CommandInput
        placeholder="Rechercher une variable"
        value={query}
        onValueChange={setQuery}
        wrapperClassName="h-12 shrink-0"
        className="h-10 py-0 text-base md:text-sm"
      />
      {/* Un fondu au bord où il reste des variables à faire défiler, seulement quand la liste défile. */}
      <CommandList ref={listRef} className={cn("max-h-none flex-1 pt-1", overflows && "scroll-fade-y scroll-fade-[3rem]")}>
        {results}
      </CommandList>
      {/* Toujours en bas, hors du défilement : le même repère, avec ou sans recherche. */}
      {actionGroup && <div className="shrink-0 border-t">{actionGroup}</div>}
    </Command>
  )
}
