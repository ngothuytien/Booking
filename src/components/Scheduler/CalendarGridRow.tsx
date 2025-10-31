import dayjs from "dayjs";
import {
  CALENDAR_GROUP_TITLE_WIDTH,
  CALENDAR_MINUTE_STEP_IN_NUMBER,
  CALENDAR_TIME_TITLE_WIDTH,
} from "src/constants/scheduler";
import { ICol, IRow, ITableBase } from "src/models/Scheduler";
import { twMerge } from "tailwind-merge";
import tw, { css, styled } from "twin.macro";

interface CalendarGridRowProps<RowCellData, ColData>
  extends ITableBase<RowCellData, ColData> {
  row: IRow<RowCellData>;
  columns: ICol<ColData>[];
  level?: number;
  isFirstRow?: boolean;
  isLastRow?: boolean;
}
function CalendarGridRow<RowCellData, ColData>({
  row,
  columns,
  level = 0,
  renderCell,
  isFirstRow = true,
  isLastRow = false,
  cellWidth = 260,
  cellHeight = 22,
  showNowLine = false,
}: CalendarGridRowProps<RowCellData, ColData>) {
  let isNow = showNowLine && typeof row.key === "number";
  let offset = 0;
  if (isNow) {
    const nowTime = dayjs().diff(dayjs().startOf("day"), "hour", true);
    isNow =
      nowTime <= row.key && nowTime > row.key - CALENDAR_MINUTE_STEP_IN_NUMBER;
    offset = Math.round(
      (row.key - nowTime) * (cellHeight / CALENDAR_MINUTE_STEP_IN_NUMBER)
    );
  }
  const titleLeft = level * CALENDAR_GROUP_TITLE_WIDTH;
  const showTitle = row.showTitle ?? true;

  if (row.children?.length) {
    return (
      <>
        <StyledRow
          key={row.key}
          className={twMerge(
            !Number.isInteger(row.key) && "minute",
            row.className
          )}
        >
          {showTitle && (
            <td
              className={twMerge(
                "col-title p-0",
                `left-${level * 20}`,
                isFirstRow && "title-0",
                columns[level]?.className
              )}
              style={{
                left: titleLeft,
                width: CALENDAR_GROUP_TITLE_WIDTH,
                boxSizing: "border-box",
              }}
              rowSpan={row.children?.length + 1}
            >
              <div className="cell-inner">
                {row.title ? (row.key % 1) * 60 || row.title : ""}
              </div>
            </td>
          )}
        </StyledRow>
        {row.children.map((r, index) => (
          <CalendarGridRow
            key={row.key + r.key}
            row={r}
            columns={columns}
            level={level + 1}
            renderCell={renderCell}
            isFirstRow={isFirstRow && index === 0}
            isLastRow={isLastRow && index === row.children!.length - 1}
            cellWidth={cellWidth}
            cellHeight={cellHeight}
            showNowLine={showNowLine}
          />
        ))}
      </>
    );
  } else {
    return (
      <StyledRow
        key={row.key}
        className={twMerge(!!(row.key % 1) && "minute", row.className)}
        nowLineStart={isNow ? titleLeft + CALENDAR_TIME_TITLE_WIDTH : undefined}
        offsetLineTop={offset}
      >
        {showTitle && (
          <td
            className={twMerge(
              "col-title",
              `left-${level * 20}`,
              isFirstRow && "title-0",
              columns[level]?.className
            )}
            style={{ left: titleLeft }}
          >
            {isNow && (
              <NowLabel offsetTop={offset}>{dayjs().format("HH:mm")}</NowLabel>
            )}
            <div className="cell-inner">
              {row.title ? (row.key % 1) * 60 || row.title : ""}
            </div>
          </td>
        )}
        {columns &&
          (isLastRow ? (
            <td colSpan={columns.filter((col) => col.title).length}>
              <div className="cell-inner"></div>
            </td>
          ) : (
            columns.map(
              (col) =>
                !col.isRowTitle && (
                  <td
                    key={col.key}
                    id={row.key + "-" + col.key}
                    className={twMerge(
                      col.className,
                      (col.disabled ||
                        (row.data && row.data[col.key]?.disabled)) &&
                        "disabled"
                    )}
                    style={{ minWidth: cellWidth, height: cellHeight }}
                  >
                    <div className="cell-inner relative h-full w-full">
                      {renderCell && renderCell(row, col)}
                    </div>
                  </td>
                )
            )
          ))}
      </StyledRow>
    );
  }
}

export default CalendarGridRow;

const StyledRow = styled.tr<{ nowLineStart?: number; offsetLineTop?: number }>(
  (props) => [
    props.nowLineStart &&
      css`
        ${tw`relative`}
        &:after {
          ${tw`absolute h-0 border border-danger-100`}
          ${css`
            content: "";
            left: ${props.nowLineStart}px;
            top: -${props.offsetLineTop || 0}px;
            width: calc(100% - ${props.nowLineStart}px);
          `}
        }
      `,
  ]
);

const NowLabel = styled.div<{ offsetTop?: number }>((props) => [
  tw`absolute right-1 -translate-y-1/2 z-20 p-1 shadow-md bg-white text-danger-100 rounded-lg`,
  css`
    top: -${props.offsetTop || 0}px;
  `,
]);
