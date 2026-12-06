import { TableBody, TableRow, TableCell } from "../../display/table"
import type { Table as TableInstance, ColumnDef } from "@tanstack/react-table"
import type { UniqueIdentifier } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { flexRender } from "@tanstack/react-table"

interface DataTableBodyProps<T> {
  table: TableInstance<T>
  dataIds: UniqueIdentifier[]
  columns: Array<ColumnDef<T>>
}

export function DataTableBody<T>({ table, dataIds, columns }: DataTableBodyProps<T>) {
  return (
    <TableBody className="**:data-[slot=table-cell]:first:w-8">
      {table.getRowModel().rows?.length ? (
        <SortableContext items={dataIds} strategy={verticalListSortingStrategy}>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </SortableContext>
      ) : (
        <TableRow>
          <TableCell colSpan={columns.length} className="h-24 text-center">
            No results.
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  )
}
