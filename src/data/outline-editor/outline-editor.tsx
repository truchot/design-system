"use client"

import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"

import { MoreHorizontal, Plus } from "../../icons"
import { Button } from "../../primitives/button"
import { DragHandle } from "../../primitives/drag-handle"
import { Input } from "../../primitives/input"
import { ConfirmDialog } from "../../overlays/confirm-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../overlays/dropdown-menu"
import { cn } from "../../utils"

/** An element of the outline: a lesson, an activity… */
export interface OutlineItem {
  id: string
  title: string
}

/** A group of elements, in order: a section, a module… */
export interface OutlineGroup<I extends OutlineItem = OutlineItem> {
  id: string
  title: string
  items: I[]
}

/** Every text the outline shows. The application gives them in its own language. */
export interface OutlineEditorLabels {
  groupTitle: string
  itemTitle: string
  addGroup: string
  addItem: string
  dragGroup: (title: string) => string
  dragItem: (title: string) => string
  groupActions: (title: string) => string
  itemActions: (title: string) => string
  moveUp: string
  moveDown: string
  moveTo: string
  moveToGroup: (title: string) => string
  deleteGroup: string
  deleteItem: string
  confirmDelete: string
  cancel: string
}

/** What the confirmation asks before a group goes, or null to delete at once. */
export interface OutlineDeletionQuestion {
  title: string
  description?: string
}

/** The element type of a group type. */
export type OutlineItemOf<G extends OutlineGroup> = G["items"][number]

export interface OutlineEditorProps<G extends OutlineGroup = OutlineGroup> {
  groups: G[]
  labels: OutlineEditorLabels
  onAddGroup: () => void
  onAddItem: (groupId: string) => void
  onRenameGroup: (groupId: string, title: string) => void
  onRenameItem: (itemId: string, title: string) => void
  onMoveGroup: (groupId: string, position: number) => void
  onMoveItem: (itemId: string, groupId: string, position: number) => void
  onDeleteGroup: (groupId: string) => void
  onDeleteItem: (itemId: string) => void
  /** Asked before a group is deleted; no answer deletes at once. */
  confirmGroupDeletion?: (group: G) => OutlineDeletionQuestion | null
  /** Whether « Supprimer » is offered (e.g. a module keeps at least one activity). */
  canDeleteGroup?: (group: G) => boolean
  canDeleteItem?: (item: OutlineItemOf<G>, group: G) => boolean
  /** Shown beside a group's title: its number of elements, its duration… */
  groupMeta?: (group: G) => React.ReactNode
  /** Shown beside an element's title: a duration field… */
  itemTrailing?: (item: OutlineItemOf<G>, group: G) => React.ReactNode
  /** Shown under an element's title: a description… */
  itemDetails?: (item: OutlineItemOf<G>, group: G) => React.ReactNode
  /** Shown in a group that has no element yet. */
  emptyGroup?: React.ReactNode
  /** Extra attributes on a group or an element (`data-*`), for tests and analytics. */
  groupAttributes?: (group: G) => Record<`data-${string}`, string>
  itemAttributes?: (item: OutlineItemOf<G>) => Record<`data-${string}`, string>
  /** A stable id, so the drag-and-drop markup is the same on the server and in the browser. */
  id?: string
  maxTitleLength?: number
  disabled?: boolean
  className?: string
}

const GROUP = "group:"
const ITEM = "item:"

type Ctx = OutlineEditorProps<OutlineGroup>

/**
 * OutlineEditor — a plan in two levels (groups, then their elements), edited in
 * place. Everything moves by dragging or from each row's menu (« Monter »,
 * « Descendre », « Déplacer vers… »), titles are renamed where they stand
 * (saved on Enter or when the field is left, put back on Escape).
 *
 * Controlled: the outline shows `groups` and reports each change; the
 * application saves it at once or keeps it in a draft until « Enregistrer ».
 */
export function OutlineEditor<G extends OutlineGroup>(props: OutlineEditorProps<G>) {
  const ctx = props as unknown as Ctx
  const { groups, labels, onAddGroup, onMoveGroup, onMoveItem, id, disabled, className } = ctx
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )
  const groupOf = (itemId: string) => groups.find((group) => group.items.some((item) => item.id === itemId))

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const activeId = String(active.id)
    const overId = String(over.id)
    if (activeId.startsWith(GROUP)) {
      if (!overId.startsWith(GROUP)) return
      const position = groups.findIndex((group) => GROUP + group.id === overId)
      onMoveGroup(activeId.slice(GROUP.length), position)
      return
    }
    const target = overId.startsWith(ITEM)
      ? groupOf(overId.slice(ITEM.length))
      : groups.find((group) => GROUP + group.id === overId)
    if (!target) return
    const position = overId.startsWith(ITEM)
      ? target.items.findIndex((item) => ITEM + item.id === overId)
      : target.items.length
    onMoveItem(activeId.slice(ITEM.length), target.id, position)
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <DndContext id={id} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={groups.map((group) => GROUP + group.id)} strategy={verticalListSortingStrategy}>
          {groups.map((group, index) => (
            <OutlineGroupRow key={group.id} ctx={ctx} group={group} index={index} />
          ))}
        </SortableContext>
      </DndContext>
      <Button type="button" variant="secondary" className="self-start" disabled={disabled} onClick={onAddGroup}>
        <Plus />
        <span>{labels.addGroup}</span>
      </Button>
    </div>
  )
}

function sortableStyle(sortable: ReturnType<typeof useSortable>): React.CSSProperties {
  const t = sortable.transform
  return {
    transform: t ? `translate3d(${Math.round(t.x)}px, ${Math.round(t.y)}px, 0)` : undefined,
    transition: sortable.transition,
  }
}

function OutlineGroupRow({ ctx, group, index }: { ctx: Ctx; group: OutlineGroup; index: number }) {
  const { groups, labels, disabled } = ctx
  const [confirming, setConfirming] = React.useState<OutlineDeletionQuestion | null>(null)
  const sortable = useSortable({ id: GROUP + group.id, disabled })
  const canDelete = ctx.canDeleteGroup?.(group) ?? true

  const askDelete = () => {
    const question = ctx.confirmGroupDeletion?.(group) ?? null
    if (question) setConfirming(question)
    else ctx.onDeleteGroup(group.id)
  }

  return (
    <div
      ref={sortable.setNodeRef}
      style={sortableStyle(sortable)}
      data-outline-group={group.id}
      {...ctx.groupAttributes?.(group)}
      className="border-border bg-card rounded-md border p-3"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
        <DragHandle label={labels.dragGroup(group.title)} disabled={disabled} {...sortable.attributes} {...sortable.listeners} />
        <TitleInput
          value={group.title}
          label={labels.groupTitle}
          className="font-medium"
          maxLength={ctx.maxTitleLength}
          disabled={disabled}
          onSave={(title) => ctx.onRenameGroup(group.id, title)}
        />
        {ctx.groupMeta && (
          <span className="text-muted-foreground col-start-2 row-start-2 text-sm whitespace-nowrap sm:col-start-3 sm:row-start-1">
            {ctx.groupMeta(group)}
          </span>
        )}
        <RowMenu label={labels.groupActions(group.title)} disabled={disabled}>
          <DropdownMenuItem disabled={index === 0} onSelect={() => ctx.onMoveGroup(group.id, index - 1)}>
            {labels.moveUp}
          </DropdownMenuItem>
          <DropdownMenuItem disabled={index === groups.length - 1} onSelect={() => ctx.onMoveGroup(group.id, index + 1)}>
            {labels.moveDown}
          </DropdownMenuItem>
          {canDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={askDelete}>
                {labels.deleteGroup}
              </DropdownMenuItem>
            </>
          )}
        </RowMenu>
      </div>
      <SortableContext items={group.items.map((item) => ITEM + item.id)} strategy={verticalListSortingStrategy}>
        <ul className="mt-2 flex flex-col gap-1 pl-2">
          {group.items.map((item, position) => (
            <OutlineItemRow key={item.id} ctx={ctx} group={group} item={item} position={position} />
          ))}
        </ul>
      </SortableContext>
      {group.items.length === 0 && ctx.emptyGroup && (
        <p className="text-muted-foreground mt-2 pl-2 text-sm">{ctx.emptyGroup}</p>
      )}
      <Button type="button" variant="ghost" size="sm" className="mt-2" disabled={disabled} onClick={() => ctx.onAddItem(group.id)}>
        <Plus />
        <span>{labels.addItem}</span>
      </Button>
      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={confirming?.title ?? ""}
        description={confirming?.description}
        confirmLabel={labels.confirmDelete}
        cancelLabel={labels.cancel}
        destructive
        onConfirm={() => {
          setConfirming(null)
          ctx.onDeleteGroup(group.id)
        }}
      />
    </div>
  )
}

function OutlineItemRow({ ctx, group, item, position }: { ctx: Ctx; group: OutlineGroup; item: OutlineItem; position: number }) {
  const { groups, labels, disabled } = ctx
  const sortable = useSortable({ id: ITEM + item.id, disabled })
  const others = groups.filter((other) => other.id !== group.id)
  const canDelete = ctx.canDeleteItem?.(item, group) ?? true
  const details = ctx.itemDetails?.(item, group)

  return (
    <li
      ref={sortable.setNodeRef}
      style={sortableStyle(sortable)}
      data-outline-item={item.id}
      {...ctx.itemAttributes?.(item)}
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
    >
      <DragHandle label={labels.dragItem(item.title)} disabled={disabled} {...sortable.attributes} {...sortable.listeners} />
      <TitleInput
        value={item.title}
        label={labels.itemTitle}
        maxLength={ctx.maxTitleLength}
        disabled={disabled}
        onSave={(title) => ctx.onRenameItem(item.id, title)}
      />
      {ctx.itemTrailing && (
        <div className="col-start-2 row-start-2 flex items-center gap-1 sm:col-start-3 sm:row-start-1">
          {ctx.itemTrailing(item, group)}
        </div>
      )}
      <RowMenu label={labels.itemActions(item.title)} disabled={disabled}>
        <DropdownMenuItem disabled={position === 0} onSelect={() => ctx.onMoveItem(item.id, group.id, position - 1)}>
          {labels.moveUp}
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={position === group.items.length - 1}
          onSelect={() => ctx.onMoveItem(item.id, group.id, position + 1)}
        >
          {labels.moveDown}
        </DropdownMenuItem>
        {others.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>{labels.moveTo}</DropdownMenuLabel>
            {others.map((other) => (
              <DropdownMenuItem key={other.id} onSelect={() => ctx.onMoveItem(item.id, other.id, other.items.length)}>
                {labels.moveToGroup(other.title)}
              </DropdownMenuItem>
            ))}
          </>
        )}
        {canDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => ctx.onDeleteItem(item.id)}>
              {labels.deleteItem}
            </DropdownMenuItem>
          </>
        )}
      </RowMenu>
      {details !== undefined && details !== null && (
        <div className="col-span-full col-start-2 sm:col-start-2">{details}</div>
      )}
    </li>
  )
}

function RowMenu({ label, disabled, children }: { label: string; disabled?: boolean; children: React.ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          className="col-start-3 row-start-1 sm:col-start-4"
          aria-label={label}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}

/** A title edited in place: saved on Enter or when the field is left, put back on Escape or when empty. */
function TitleInput(props: {
  value: string
  label: string
  onSave: (title: string) => void
  className?: string
  maxLength?: number
  disabled?: boolean
}) {
  const { value, label, onSave, className, maxLength = 255, disabled } = props
  const [draft, setDraft] = React.useState(value)
  const [shown, setShown] = React.useState(value)
  const cancelled = React.useRef(false)
  if (shown !== value) {
    setShown(value)
    setDraft(value)
  }
  const save = () => {
    const title = draft.trim()
    if (cancelled.current) {
      cancelled.current = false
      setDraft(value)
      return
    }
    if (title === "" || title === value) {
      setDraft(value)
      return
    }
    onSave(title)
  }
  return (
    <Input
      aria-label={label}
      value={draft}
      maxLength={maxLength}
      disabled={disabled}
      className={className}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={save}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur()
        if (event.key === "Escape") {
          cancelled.current = true
          event.currentTarget.blur()
        }
      }}
    />
  )
}
