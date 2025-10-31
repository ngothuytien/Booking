import classNames from "classnames";
import { GeneralActions } from "src/app/[locale]/appointment/components/Actions/General";
import CalendarMenu, { Overlay } from "src/components/Scheduler/CalendarMenu";
import useScheduler from "src/hooks/useScheduler";
import { useToggle } from "src/hooks/useToggle";
import { EventType } from "src/models/Scheduler";

export const SchedulerFloatButton = () => {
  const { createDraftAppointment } = useScheduler();
  const { state: opened, change: setOpened } = useToggle();

  const handleSelectOptions = (option: EventType) => {
    createDraftAppointment(option);
    setOpened(false);
  };

  return (
    <div className="group fixed z-20 bottom-12 right-4 sm:right-8">
      {opened && <Overlay />}
      <div className="z-20 relative h-full">
        <CalendarMenu
          items={[
            {
              title: "NEW APPOINTMENT",
              onClick: () => handleSelectOptions("APPOINTMENT"),
            },
            {
              title: "ADD BLOCK TIME",
              onClick: () => handleSelectOptions("RESERVATION"),
            },
          ]}
          placement="topRight"
          opened={opened}
          change={setOpened}
        >
          <button
            className={classNames(
              "p-3 flex items-center justify-center rounded-full shadow-xl",
              opened ? "bg-white text-black" : "bg-primary-green-100 text-white"
            )}
          >
            <svg
              viewBox="0 0 20 20"
              enableBackground="new 0 0 20 20"
              className={classNames(
                "w-6 h-6 transition-all duration-[0.6s]",
                opened && "rotate-45"
              )}
            >
              <path
                fill="currentColor"
                d="M16,10c0,0.553-0.048,1-0.601,1H11v4.399C11,15.951,10.553,16,10,16c-0.553,0-1-0.049-1-0.601V11H4.601
              C4.049,11,4,10.553,4,10c0-0.553,0.049-1,0.601-1H9V4.601C9,4.048,9.447,4,10,4c0.553,0,1,0.048,1,0.601V9h4.399
              C15.952,9,16,9.447,16,10z"
              />
            </svg>
          </button>
        </CalendarMenu>
        <GeneralActions />
      </div>
    </div>
  );
};
