import { Row } from "antd";
import { Dayjs } from "dayjs";
import { UIEvent, memo, useEffect, useRef, useState } from "react";
import MobileWeekDay from "src/components/Scheduler/MobileWeekDay";
import { getDayOfWeek } from "src/utilities/dateTime";

const days = Array.from(Array(7).keys());
interface MobileWeekDaysProps {
  currentDate: Dayjs;
  onCurrentDateChange: (date: Dayjs) => void;
}

const MobileWeekDays = ({
  currentDate,
  onCurrentDateChange,
}: MobileWeekDaysProps) => {
  const [weekPages, setWeekPages] = useState<number[]>([-1, 0, 1]);
  const ref = useRef<HTMLDivElement>(null);

  const handleScroll = (e: UIEvent<HTMLElement>) => {
    const { scrollWidth, scrollLeft, clientWidth } = e.currentTarget;
    const left = scrollLeft <= 0;
    const right = scrollWidth - Math.ceil(scrollLeft) <= clientWidth;
    if (left) {
      setWeekPages((prevState) => [prevState[0] - 1, ...prevState]);
      setTimeout(() => {
        if (ref.current) {
          ref.current.scrollLeft += clientWidth;
        }
      });
    }
    if (right) {
      setWeekPages((prevState) => [
        ...prevState,
        prevState[prevState.length - 1] + 1,
      ]);
    }
  };

  useEffect(() => {
    if (ref.current) {
      ref.current.scrollLeft = weekPages.indexOf(0) * ref.current.clientWidth;
    }
  }, [currentDate]);

  return (
    <Row
      className="flex w-full overflow-x-scroll scrollbar-hide"
      wrap={false}
      onScroll={handleScroll}
      ref={ref}
    >
      {weekPages.map((page) => {
        const week = currentDate.add(page, "week");
        return days.map((i) => {
          const date = getDayOfWeek(week, i);
          return (
            <MobileWeekDay
              key={date.format("YYYYMMDD")}
              date={date}
              active={currentDate.isSame(date, "d")}
              onClick={onCurrentDateChange}
            />
          );
        });
      })}
    </Row>
  );
};

export default memo(MobileWeekDays);
