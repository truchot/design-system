'use client';

import type { AnchorHTMLAttributes, ElementType, ReactNode } from 'react';
import { Button } from "../../primitives/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../primitives/select"
import { Label } from "../../primitives/label"
import { IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight } from "@tabler/icons-react"
import type { Table as TableInstance } from "@tanstack/react-table"

/**
 * Minimal contract for an injected link component (e.g. `next/link`).
 * Anything that accepts an `href` string plus standard anchor attributes works.
 */
export type DataTablePaginationLinkComponent = ElementType<
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode }
>;

export interface DataTablePaginationProps<T> {
  /** Current page, 1-based. */
  page: number
  /** Total number of pages. */
  pageCount: number
  /**
   * Called when the user navigates to another page.
   * Optional when `buildHref` handles navigation through links.
   */
  onPageChange?: (page: number) => void
  /**
   * When provided, page controls render as links pointing to `buildHref(page)`
   * (plain `<a>` by default, or `LinkComponent` when injected).
   * Without it, page controls are plain buttons wired to `onPageChange`.
   */
  buildHref?: (page: number) => string
  /** Link component used with `buildHref` (e.g. `next/link`). Defaults to `<a>`. */
  LinkComponent?: DataTablePaginationLinkComponent
  /** Current page size. Defaults to 10. */
  pageSize?: number
  /** Page size choices. Defaults to `[10, 25, 50, 100]`. */
  pageSizeOptions?: number[]
  /** Called when the user picks another page size. The selector is hidden when omitted. */
  onPageSizeChange?: (pageSize: number) => void
  /** Table instance, used only to display the selected-rows summary. */
  table?: TableInstance<T>
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export function DataTablePagination<T>({
  page,
  pageCount = 1,
  onPageChange,
  buildHref,
  LinkComponent = 'a',
  pageSize = 10,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPageSizeChange,
  table,
}: DataTablePaginationProps<T>) {
  const safePageCount = Math.max(1, pageCount);
  const currentPage = Math.min(Math.max(1, page), safePageCount);

  const isPaginationDisabled = safePageCount <= 1;
  const canPreviousPage = !isPaginationDisabled && currentPage > 1;
  const canNextPage = !isPaginationDisabled && currentPage < safePageCount;

  const renderPageControl = (
    targetPage: number,
    enabled: boolean,
    label: string,
    icon: ReactNode,
    className: string,
  ) => {
    if (buildHref) {
      return (
        <Button
          asChild
          variant="outline"
          size="icon"
          className={`${className}${enabled ? '' : ' pointer-events-none opacity-50'}`}
        >
          <LinkComponent
            href={buildHref(targetPage)}
            aria-disabled={!enabled}
            aria-label={label}
            tabIndex={enabled ? undefined : -1}
            onClick={enabled ? () => onPageChange?.(targetPage) : undefined}
          >
            {icon}
          </LinkComponent>
        </Button>
      );
    }

    return (
      <Button
        variant="outline"
        size="icon"
        className={className}
        disabled={!enabled}
        aria-label={label}
        onClick={() => onPageChange?.(targetPage)}
      >
        {icon}
      </Button>
    );
  };

  return (
    <div className="flex items-center justify-between px-4">
      <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
        {table
          ? `${table.getFilteredSelectedRowModel().rows.length} of ${table.getFilteredRowModel().rows.length} ligne(s) sélectionnée(s).`
          : null}
      </div>
      <div className="flex w-full items-center gap-8 lg:w-fit">
        {onPageSizeChange && (
          <div className="hidden items-center gap-2 lg:flex">
            <Label htmlFor="rows-per-page" className="text-sm font-medium">
              Lignes par page
            </Label>
            <Select
              value={`${pageSize}`}
              onValueChange={(value) => onPageSizeChange(Number(value))}
            >
              <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                <SelectValue placeholder={pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {pageSizeOptions.map((size) => (
                  <SelectItem key={size} value={`${size}`}>{size}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="flex w-fit items-center justify-center text-sm font-medium">
          Page {currentPage} sur {safePageCount}
        </div>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {renderPageControl(1, canPreviousPage, 'Go to first page', <IconChevronsLeft />, 'hidden size-8 lg:flex')}
          {renderPageControl(currentPage - 1, canPreviousPage, 'Go to previous page', <IconChevronLeft />, 'size-8')}
          {renderPageControl(currentPage + 1, canNextPage, 'Go to next page', <IconChevronRight />, 'size-8')}
          {renderPageControl(safePageCount, canNextPage, 'Go to last page', <IconChevronsRight />, 'hidden size-8 lg:flex')}
        </div>
      </div>
    </div>
  )
}
