"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (value: T[keyof T], item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  pageSize?: number;
  title?: string;
  description?: string;
}

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  pageSize = 10,
  title,
  description,
}: DataTableProps<T>) {
  const [pageIndex, setPageIndex] = React.useState(0);

  const pageCount = Math.ceil(data.length / pageSize);
  const start = pageIndex * pageSize;
  const pageData = data.slice(start, start + pageSize);

  return (
    <div className="space-y-4">
      {(title || description) && (
        <div>
          {title && <h3 className="text-lg font-medium">{title}</h3>}
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      )}

      <div className="">
        <Table>
          <TableHeader className=" bg-accent border-b-0">
            <TableRow className=" border-b-card rounded-lg border-0">
              {columns.map((col) => (
                <TableHead key={String(col.key)} className=" border-b-0">
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className=" border-t-0">
            {pageData.map((item, index) => (
              <TableRow key={index} className="hover:bg-accent/50 ">
                {columns.map((col) => (
                  <TableCell key={String(col.key)}>
                    {col.render
                      ? col.render(item[col.key as keyof T], item)
                      : String(item[col.key as keyof T] || "")}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {pageCount > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setPageIndex(Math.max(0, pageIndex - 1));
                }}
                className={
                  pageIndex === 0 ? "pointer-events-none opacity-50" : ""
                }
              />
            </PaginationItem>
            {Array.from({ length: pageCount }, (_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  href="#"
                  isActive={i === pageIndex}
                  onClick={(e) => {
                    e.preventDefault();
                    setPageIndex(i);
                  }}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setPageIndex(Math.min(pageCount - 1, pageIndex + 1));
                }}
                className={
                  pageIndex === pageCount - 1
                    ? "pointer-events-none opacity-50"
                    : ""
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
