import { TableHeader, TableRow, TableHead } from "../../display/table"
import { flexRender } from "@tanstack/react-table"
import type { Table as TableInstance } from "@tanstack/react-table"

interface DataTableHeaderProps<T> {
  table: TableInstance<T>
}

export function DataTableHeader<T>({ table }: DataTableHeaderProps<T>) {
  return (
    <TableHeader className="bg-muted sticky top-0 z-10">
      {table.getHeaderGroups().map((headerGroup) => (
        <TableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <TableHead key={header.id} colSpan={header.colSpan}>
              {header.isPlaceholder
                ? null
                : flexRender(header.column.columnDef.header, header.getContext())}
            </TableHead>
          ))}
        </TableRow>
      ))}
    </TableHeader>
  )
}
