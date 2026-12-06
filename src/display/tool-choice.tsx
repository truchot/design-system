"use client"

import * as React from "react"

import { cn } from "../utils"
import { Checkbox } from "../primitives/checkbox"
import { Label } from "../primitives/label"
import { GoogleFavicon } from "./google-favicon"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "./item"

/** A tool the person can choose: its key, its name, and its site (for its favicon). */
interface ToolChoiceOption {
  key: string
  label: string
  url: string
}

interface ToolChoiceCardProps {
  tool: ToolChoiceOption
  checked: boolean
  /** Id of the card's checkbox, which its label points to. */
  checkboxId: string
  onCheckedChange: () => void
}

/** One tool, as a card: its favicon and name, the checkbox in the corner, the whole card clickable. */
function ToolChoiceCard({ tool, checked, checkboxId, onCheckedChange }: ToolChoiceCardProps) {
  return (
    <div
      data-slot="tool-choice-card"
      className={cn(
        "border rounded-sm transition-all",
        checked ? "ring-2 ring-purple-600 bg-purple-50 border-purple-200" : "bg-white border-border hover:border-gray-300"
      )}
    >
      <div className="relative flex flex-col items-center justify-center h-full p-4">
        <Label
          htmlFor={checkboxId}
          className={cn(
            "flex flex-col items-center justify-center gap-2 cursor-pointer h-full w-full",
            "before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full"
          )}
        >
          <GoogleFavicon url={tool.url} alt="" className="size-12" />
          <span className="text-center">{tool.label}</span>
        </Label>
        <Checkbox
          id={checkboxId}
          className="absolute top-2 right-2 !w-4 !h-4 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
          checked={checked}
          onCheckedChange={onCheckedChange}
        />
      </div>
    </div>
  )
}

interface ToolChoiceGridProps {
  tools: ToolChoiceOption[]
  /** The chosen tool's key, '' while none is chosen. */
  selectedKey: string
  /** Called with the clicked tool's key, or '' when the chosen tool is clicked again. */
  onSelect: (key: string) => void
  className?: string
}

/**
 * ToolChoiceGrid — Molecule: the tools a person picks from (signature,
 * attendance…), one card per tool, the chosen one ringed. Clicking the chosen
 * card again leaves none chosen.
 */
function ToolChoiceGrid({ tools, selectedKey, onSelect, className }: ToolChoiceGridProps) {
  const id = React.useId()
  return (
    <div data-slot="tool-choice-grid" className={cn("grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3", className)}>
      {tools.map((tool) => {
        const checked = selectedKey === tool.key
        return (
          <ToolChoiceCard
            key={tool.key}
            tool={tool}
            checked={checked}
            checkboxId={`${id}-${tool.key}`}
            onCheckedChange={() => onSelect(checked ? "" : tool.key)}
          />
        )
      })}
    </div>
  )
}

interface ToolChoiceEmptyStateProps {
  title: string
  description: string
  /** Illustration au-dessus du titre (mascotte, pictogramme…). */
  illustration?: React.ReactNode
}

/** ToolChoiceEmptyState — Molecule: an illustration, inviting to choose a tool while none is chosen. */
function ToolChoiceEmptyState({ title, description, illustration }: ToolChoiceEmptyStateProps) {
  return (
    <Item data-slot="tool-choice-empty-state" className="flex-col border-2 border-dashed border-background p-12">
      <ItemContent className="flex-col items-center justify-center">
        {illustration && <ItemMedia className="size-40 mx-auto">{illustration}</ItemMedia>}
        <ItemTitle>{title}</ItemTitle>
        <ItemDescription>{description}</ItemDescription>
      </ItemContent>
    </Item>
  )
}

export {
  ToolChoiceCard,
  ToolChoiceGrid,
  ToolChoiceEmptyState,
  type ToolChoiceOption,
  type ToolChoiceCardProps,
  type ToolChoiceGridProps,
  type ToolChoiceEmptyStateProps,
}
