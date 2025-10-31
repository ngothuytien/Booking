import { Col } from "antd";
import classNames from "classnames";
import dayjs, { Dayjs } from "dayjs";

interface MobileWeekDayProps {
  date: Dayjs;
  active?: boolean;
  onClick: (date: Dayjs) => void;
}

const MobileWeekDay = ({
  date,
  active = false,
  onClick,
}: MobileWeekDayProps) => (
  <Col
    flex="none"
    className="text-center p-2 w-[calc(100%/7)]"
    onClick={() => onClick(date)}
  >
    <div className="text-neutral-300 text-xs uppercase">
      {date.format("ddd")}
    </div>
    <div
      className={classNames(
        "inline-block w-6 h-6 p-[2px] text-center rounded-full text-neutral-100 font-medium",
        active && "bg-primary-green-100 text-white",
        dayjs().isSame(date, "d") && "border border-primary-green-100"
      )}
    >
      {date.format("D")}
    </div>
  </Col>
);

export default MobileWeekDay;
