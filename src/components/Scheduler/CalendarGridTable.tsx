"use client";

import dynamic from "next/dynamic";
import { Fragment, memo } from "react";
import CalendarGridRow from "src/components/Scheduler/CalendarGridRow";
import {
  CALENDAR_GROUP_TITLE_WIDTH,
  CALENDAR_TIME_TITLE_WIDTH,
} from "src/constants/scheduler";
import { ICol, IRow, ITableBase } from "src/models/Scheduler";
import { twMerge } from "tailwind-merge";
import tw, { css, styled } from "twin.macro";

const ScrollBar = dynamic(
  () =>
    import("@ez-kits/scrollbar-react").then(({ ScrollBar }) => ({
      default: ScrollBar,
    })),
  { ssr: false }
);

interface CalendarGridTableProps<RowCellData, ColData>
  extends ITableBase<RowCellData, ColData> {
  columns: ICol<ColData>[];
  rows: IRow<RowCellData>[];
  bodyGap?: boolean;
  rowTitlePlacement?: "top" | "center";
  tableContainerId?: string;
  className?: string;
}

function UnMemoCalendarGridTable<RowCellData, ColData>({
  columns,
  rows,
  renderCell,
  renderHeader,
  cellWidth,
  cellHeight,
  showNowLine,
  bodyGap = true,
  rowTitlePlacement = "top",
  tableContainerId,
  className,
}: CalendarGridTableProps<RowCellData, ColData>) {
  return (
    <TableContainer
      id={tableContainerId}
      className={className}
      vertical={{
        className: "w-2 bg-neutral-400 rounded hidden lg:block",
        startOffset: 48,
      }}
      horizontal={{
        className: "h-2 bg-neutral-400 rounded hidden lg:block",
        startOffset: 58,
      }}
    >
      <CalendarTable
        id="calendarTable"
        bodyGap={bodyGap}
        rowTitlePlacement={rowTitlePlacement}
      >
        <thead>
          <tr>
            {columns &&
              columns.map((col) => (
                <Fragment key={col.key}>
                  {col.title ? (
                    <th
                      className={twMerge("p-0", col.className)}
                      style={{ maxWidth: cellWidth }}
                    >
                      {renderHeader ? renderHeader(col) : col.title}
                    </th>
                  ) : (
                    <th
                      className={twMerge("col-title", col.className)}
                      style={{ maxWidth: cellWidth }}
                    >
                      <div className="cell-inner"></div>
                    </th>
                  )}
                </Fragment>
              ))}
          </tr>
        </thead>
        <tbody>
          {rows &&
            rows.map((row, index) => (
              <CalendarGridRow
                key={row.key}
                row={row}
                columns={columns}
                renderCell={renderCell}
                isFirstRow={index === 0}
                isLastRow={bodyGap ? index === rows.length - 1 : false}
                cellWidth={cellWidth}
                cellHeight={cellHeight}
                showNowLine={showNowLine}
              />
            ))}
        </tbody>
      </CalendarTable>
    </TableContainer>
  );
}

const CalendarGridTable = memo(UnMemoCalendarGridTable) as <
  RowCellData,
  ColData
>(
  props: CalendarGridTableProps<RowCellData, ColData>
) => ReturnType<typeof UnMemoCalendarGridTable>;

export default CalendarGridTable;

const TableContainer = styled(ScrollBar as any)`
  ${tw`w-full h-[calc(100dvh-5.1rem)] relative z-0 overflow-auto border-t border-neutral-400`}
  &::-webkit-scrollbar {
    ${tw`w-0 h-0`}
  }
  &::-webkit-scrollbar-thumb {
    ${tw`w-0 h-0`}
  }
`;
const CalendarTable = styled.table<{
  bodyGap?: boolean;
  rowTitlePlacement?: "top" | "center";
}>`
  ${tw`min-w-full bg-white-bg border-b`}
  &.dragging {
    .cell-inner ul li {
      z-index: 0 !important;
    }
  }
  thead,
  tbody {
    tr {
      th,
      td {
        &.col-title {
          ${tw`z-0`}
          .cell-inner {
            ${tw`w-14 h-full`}
          }
          &.time {
            ${CALENDAR_TIME_TITLE_WIDTH
              ? css`
                  width: ${CALENDAR_TIME_TITLE_WIDTH}px;
                `
              : tw`w-14`}
            .cell-inner {
              ${tw`text-right`}
              ${CALENDAR_TIME_TITLE_WIDTH
                ? css`
                    width: ${CALENDAR_TIME_TITLE_WIDTH}px;
                  `
                : tw`w-14`}
            }
          }
          &.staff {
            .cell-inner {
              ${tw`text-center`}
              ${CALENDAR_GROUP_TITLE_WIDTH
                ? css`
                    width: ${CALENDAR_GROUP_TITLE_WIDTH}px;
                  `
                : tw`w-20`}
            }
          }
        }
      }
    }
  }
  thead {
    ${tw`shadow-md sticky z-20 top-0 bg-white`}
    th {
      ${tw`font-normal h-12 border-b border-neutral-400 text-left`}
      &.col-title {
        ${tw`z-30`}
      }
    }
  }
  tbody {
    ${tw`bg-white`}

    &:before {
      ${tw`block`}
      ${css`
        content: "";
      `}
      ${({ bodyGap }) => (bodyGap ? tw`h-6` : tw`w-0`)}
    }

    tr {
      td {
        ${tw`border-t border-r border-neutral-400 h-6`}
        &.col-title {
          ${tw`bg-white sticky z-3 text-sm border-0`}
          .cell-inner {
            ${tw`absolute left-0 z-10 px-2 w-full`}
            ${({ rowTitlePlacement }) =>
              rowTitlePlacement === "top"
                ? tw`-top-2`
                : tw`top-1/2 -translate-y-1/2`}
            &:after {
              ${tw`border-r border-neutral-400 absolute right-0 h-full`}
              ${({ rowTitlePlacement }) =>
                rowTitlePlacement === "top" ? tw`-top-4` : undefined}
              ${css`
                content: "";
              `}
            }
          }
          &.title-0 {
            .cell-inner {
              &:before {
                ${tw`absolute left-0 -top-4 w-full h-6 bg-white`}
                ${css`
                  content: "";
                  z-index: -1;
                `}
              }
            }
          }
        }
        &.disabled {
          ${tw`bg-neutral-600`}
        }
      }
      &.minute {
        td {
          ${css`
            border-top-style: dashed;
          `}
          &.col-title {
            ${tw`text-gray-300 text-xs`}
          }
        }
      }
    }
  }
`;
