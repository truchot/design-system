"use client"

import * as React from "react"
import { Loader2, Search } from '../icons'

import { cn } from "../utils"
import { Input } from "../primitives/input"
import { Label } from "../primitives/label"
import { Popover, PopoverAnchor, PopoverContent } from "./popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "./command"

/**
 * Autocomplete — a generic async combobox.
 *
 * The assembled primitive behind the domain autocompletes (address, trainer,
 * company): an input + suggestions popover + loading/empty + label/error/helper
 * + click-outside. Item rendering is a caller-owned `renderItem` slot.
 *
 * Two data-source modes:
 * - **Uncontrolled** — pass `fetchItems`; the component debounces the query,
 *   calls it, and owns the results + loading state.
 * - **Controlled** — pass `items` + `isLoading` + `onQueryChange`; the caller
 *   (e.g. a reactive search hook) owns the results, loading and debounce.
 */
export interface AutocompleteProps<T> {
  onSelect: (item: T) => void
  /** The string shown in the input after selection, and the default row label. */
  getItemLabel: (item: T) => string
  /** Stable id per item — required for `excludeIds` and keys. */
  getItemId?: (item: T) => string
  /** Custom row content (avatar/badge rows). Defaults to `getItemLabel`. */
  renderItem?: (item: T) => React.ReactNode

  // ── Uncontrolled data source ──
  /** Async source, debounced by the component. Omit when using controlled mode. */
  fetchItems?: (query: string) => Promise<T[]>

  // ── Controlled data source ──
  /** Results owned by the caller. Providing this switches to controlled mode. */
  items?: T[]
  /** Loading flag owned by the caller (controlled mode). */
  isLoading?: boolean
  /** Called on every query change (controlled mode — caller owns debounce/fetch). */
  onQueryChange?: (query: string) => void

  value?: string
  onChange?: (query: string) => void

  excludeIds?: string[]
  minChars?: number
  debounceMs?: number

  label?: React.ReactNode
  error?: string
  helperText?: React.ReactNode
  placeholder?: string
  emptyMessage?: React.ReactNode
  loadingMessage?: React.ReactNode

  disabled?: boolean
  required?: boolean
  autoFocus?: boolean
  name?: string
  id?: string
  className?: string
}

export function Autocomplete<T>({
  onSelect,
  getItemLabel,
  getItemId,
  renderItem,
  fetchItems,
  items,
  isLoading,
  onQueryChange,
  value = "",
  onChange,
  excludeIds,
  minChars = 2,
  debounceMs = 300,
  label,
  error,
  helperText,
  placeholder = "Rechercher…",
  emptyMessage = "Aucun résultat",
  loadingMessage = "Recherche en cours…",
  disabled = false,
  required = false,
  autoFocus = false,
  name,
  id,
  className,
}: AutocompleteProps<T>) {
  const controlled = items !== undefined

  const [inputValue, setInputValue] = React.useState(value)
  const [open, setOpen] = React.useState(false)
  const [internalItems, setInternalItems] = React.useState<T[]>([])
  const [internalLoading, setInternalLoading] = React.useState(false)
  const [searchError, setSearchError] = React.useState<string | null>(null)

  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const fieldId = id || name

  const rawItems = controlled ? items ?? [] : internalItems
  const loading = controlled ? Boolean(isLoading) : internalLoading
  const visibleItems =
    excludeIds && excludeIds.length > 0 && getItemId
      ? rawItems.filter((item) => !excludeIds.includes(getItemId(item)))
      : rawItems

  React.useEffect(() => {
    setInputValue(value)
  }, [value])

  const runFetch = React.useCallback(
    (query: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(async () => {
        if (!fetchItems || query.length < minChars) {
          setInternalItems([])
          setOpen(false)
          return
        }
        setInternalLoading(true)
        setSearchError(null)
        try {
          setInternalItems(await fetchItems(query))
          setOpen(true)
        } catch {
          setSearchError("Erreur lors de la recherche")
          setInternalItems([])
        } finally {
          setInternalLoading(false)
        }
      }, debounceMs)
    },
    [fetchItems, minChars, debounceMs]
  )

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value
    setInputValue(next)
    onChange?.(next)
    if (controlled) {
      onQueryChange?.(next)
      setOpen(next.length >= minChars)
    } else {
      runFetch(next)
    }
  }

  const handleSelect = (item: T) => {
    const nextLabel = getItemLabel(item)
    setInputValue(nextLabel)
    onChange?.(nextLabel)
    onSelect(item)
    setOpen(false)
    if (!controlled) setInternalItems([])
  }

  React.useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        listRef.current &&
        !listRef.current.contains(target) &&
        inputRef.current &&
        !inputRef.current.contains(target)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", onClickOutside)
    return () => document.removeEventListener("mousedown", onClickOutside)
  }, [])

  React.useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  const describedBy = error
    ? `${fieldId}-error`
    : helperText
      ? `${fieldId}-helper`
      : undefined

  return (
    <div className={cn("relative w-full", className)}>
      {label && (
        <Label
          htmlFor={fieldId}
          className={cn("mb-1 block text-sm font-medium", error && "text-destructive")}
        >
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}

      {/*
        La liste s'ouvre dans un portail, ancrée sous le champ : dans une carte
        repliable (overflow-hidden) ou une feuille qui défile, elle restait
        coupée par son conteneur.
      */}
      <Popover open={open}>
        <PopoverAnchor asChild>
          <div className="relative">
            {loading ? (
              <Loader2 className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 animate-spin" />
            ) : (
              <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
            )}
            <Input
              ref={inputRef}
              type="search"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault()
                  setOpen(false)
                }
              }}
              onFocus={() => {
                if (visibleItems.length > 0) setOpen(true)
              }}
              placeholder={placeholder}
              disabled={disabled}
              required={required}
              autoFocus={autoFocus}
              name={name}
              id={fieldId}
              className="pl-9"
              role="combobox"
              aria-expanded={open}
              aria-invalid={!!error}
              aria-describedby={describedBy}
            />
          </div>
        </PopoverAnchor>
        {open && (
          <PopoverContent
            ref={listRef}
            align="start"
            sideOffset={4}
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
            className="w-(--radix-popover-trigger-width) p-0"
          >
            <Command shouldFilter={false} className="rounded-md border-0 bg-transparent">
              <CommandList className="max-h-60">
                {loading && (
                  <div className="text-muted-foreground py-6 text-center text-sm">
                    <Loader2 className="mr-2 inline-block size-4 animate-spin" />
                    {loadingMessage}
                  </div>
                )}
                {!loading &&
                  visibleItems.length === 0 &&
                  inputValue.length >= minChars && (
                    <CommandEmpty>{emptyMessage}</CommandEmpty>
                  )}
                {!loading && visibleItems.length > 0 && (
                  <CommandGroup>
                    {visibleItems.map((item, i) => {
                      const itemKey = getItemId
                        ? getItemId(item)
                        : `${getItemLabel(item)}-${i}`
                      return (
                        <CommandItem
                          key={itemKey}
                          value={itemKey}
                          onSelect={() => handleSelect(item)}
                          className="cursor-pointer"
                        >
                          {renderItem ? renderItem(item) : getItemLabel(item)}
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                )}
              </CommandList>
            </Command>
          </PopoverContent>
        )}
      </Popover>

      {(error || searchError) && (
        <p id={`${fieldId}-error`} className="text-destructive mt-1 text-sm">
          {error || searchError}
        </p>
      )}
      {helperText && !error && !searchError && (
        <p id={`${fieldId}-helper`} className="text-muted-foreground mt-1 text-sm">
          {helperText}
        </p>
      )}
    </div>
  )
}
