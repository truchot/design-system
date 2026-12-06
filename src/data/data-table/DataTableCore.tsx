import * as React from "react"
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  type ColumnDef,
  type VisibilityState,
  type ColumnFiltersState,
  type SortingState,
} from "@tanstack/react-table"
import {
  useSensor,
  useSensors,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  type UniqueIdentifier,
  type DragEndEvent,
} from "@dnd-kit/core"

export interface DataTableCoreProps<T extends { id: string | number }> {
  columns: ColumnDef<T>[]
  data: T[]
  pageCount?: number
  children: (core: DataTableCoreResult<T>) => React.ReactNode
}

export interface DataTableCoreResult<T> {
  table: ReturnType<typeof useReactTable<T>>
  pageCount?: number
  dataIds: UniqueIdentifier[]
  sensors: ReturnType<typeof useSensors>
  handleDragEnd: (event: DragEndEvent) => void
}

export function DataTableCore<T extends { id: string | number }>({ columns, data, pageCount, children }: DataTableCoreProps<T>) {
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  )
  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => data?.map((row) => row.id) || [],
    [data]
  )
  const table = useReactTable({
    data,
    columns,
    pageCount: pageCount ?? -1,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
    },
    manualPagination: true,
    getRowId: (row) => row.id?.toString?.() ?? '',
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })
  function handleDragEnd() {
    // La logique de drag & drop sera branchée dans le composant body
  }
  return <>{children({ table, pageCount, dataIds, sensors, handleDragEnd })}</>
}
