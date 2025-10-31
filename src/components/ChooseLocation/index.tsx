"use client";

import { CheckOutlined } from "@ant-design/icons";
import { Grid } from "antd";
import { useMergedState } from "rc-util";
import { ReactElement, useEffect, useMemo } from "react";
import PickLocationModal from "src/components/ChooseLocation/PickLocation";
import AppPopover from "src/components/base/AppPopover";
import AppTypography from "src/components/base/AppTypography";
import useLocation from "src/hooks/useLocation";
import { useToggle } from "src/hooks/useToggle";
import { Location } from "src/models/Location";
import { twMerge } from "tailwind-merge";
import tw, { styled } from "twin.macro";

interface ChooseLocationProps {
  type?: "modal" | "dropdown";
  value?: string;
  onChange?: (id: string) => void;
  children: (props: {
    toggleOpen: () => void;
    location?: Location;
    opened: boolean;
  }) => ReactElement;
}

const ChooseLocation = ({
  type = "modal",
  value,
  onChange,
  children,
}: ChooseLocationProps) => {
  const { sm } = Grid.useBreakpoint();
  // Handle open modal/dropdown
  const { state: opened, off: close, toggle: toggleOpen, change } = useToggle();
  const useModal = type === "modal" || !sm;
  const useDropdown = type === "dropdown" && sm;

  // Handle select location
  const { locations, currentLocation } = useLocation();
  const [selectedLocationId, setSelectedLocationId] = useMergedState<
    Location["id"]
  >(() => value ?? currentLocation?.id ?? locations?.[0]?.id, {
    value,
    onChange,
  });

  const selectedLocation = useMemo(
    () => locations.find(({ id }) => id === selectedLocationId),
    [locations, selectedLocationId]
  );

  const selectLocation = (id: string) => {
    setSelectedLocationId(id);
    close();
  };

  // Handle fetch locations
  useEffect(() => {
    selectedLocationId === undefined &&
      locations[0] &&
      selectLocation(locations[0].id);
  }, [locations]);

  return (
    <>
      <AppPopover
        open={useDropdown ? opened : false}
        onOpenChange={change}
        title={<span className="text-2xl font-bold">Select your location</span>}
        trigger={["click"]}
        placement="rightTop"
        content={() => (
          <div className="-mx-3 w-96 max-w-[100vw]">
            {locations.map((location) => {
              const selected = location.id === selectedLocationId;
              const disabled = false;

              return (
                <div
                  key={location.id}
                  className={twMerge(
                    "w-full h-full flex justify-between gap-4 cursor-pointer p-3",

                    selected ? "bg-primary-green-400" : "hover:bg-neutral-500",
                    disabled && "cursor-not-allowed bg-neutral-400"
                  )}
                  onClick={() => !disabled && selectLocation(location.id)}
                >
                  <div className="flex flex-col">
                    <AppTypography className="font-bold leading-[22px] text-neutral-100">
                      {location.name}
                    </AppTypography>
                    <AppTypography className=" leading-5 text-[15px]">
                      {location.address}
                    </AppTypography>
                  </div>
                  {selected && (
                    <CheckOutlined className="text-primary-green-100" />
                  )}
                </div>
              );
            })}
          </div>
        )}
      >
        {opened}
        {children({ toggleOpen, opened, location: selectedLocation })}
      </AppPopover>

      {useModal && (
        <PickLocationModal
          open={opened}
          onClose={close}
          onChange={selectLocation}
          value={selectedLocationId}
          locations={locations}
        />
      )}
    </>
  );
};

export default ChooseLocation;

const DropdownContainer = styled.div`
  ${tw`w-max-content overflow-visible bg-white py-2 shadow-lg rounded-lg`}

  &::before {
    content: "";
    position: absolute;
    top: -15px; /* Adjust the positioning of the pointer */
    left: 10%;
    transform: translateX(-50%);
    border: 8px solid transparent;
    border-bottom-color: #fff;
  }
`;
