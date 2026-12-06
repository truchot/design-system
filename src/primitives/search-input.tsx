import * as React from "react"
import { LoaderCircle, Search } from "../icons"
import { PrefixedInput, type PrefixedInputProps } from "./prefixed-input"

export interface SearchInputProps extends Omit<PrefixedInputProps, "leading"> {
  /** Show an animated loader replacing the search icon (e.g. during async search) */
  isLoading?: boolean
}

/**
 * SearchInput — Molecule: Search icon + Input, a PrefixedInput
 *
 * When `isLoading` is `true`, an animated spinner replaces the search icon
 * to indicate that a search operation is in progress.
 *
 * @example Default
 * ```tsx
 * <SearchInput placeholder="Rechercher un dossier..." />
 * ```
 *
 * @example Loading state
 * ```tsx
 * <SearchInput placeholder="Rechercher..." isLoading />
 * ```
 */
export function SearchInput({ isLoading = false, ...props }: SearchInputProps) {
  return (
    <PrefixedInput
      leading={isLoading ? <LoaderCircle className="animate-spin" /> : <Search />}
      {...props}
    />
  )
}
