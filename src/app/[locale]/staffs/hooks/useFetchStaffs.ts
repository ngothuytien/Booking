import { useQuery } from "@tanstack/react-query";
import { StaffItem } from "src/app/[locale]/staffs/models/Staff";
import StaffRepository from "src/app/[locale]/staffs/repositories/StaffRepository";
import { transformServerStaffToStaffItem } from "src/app/[locale]/staffs/utilities/transformers/betweenStaffItemAndServerStaff";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";

interface UseFetchStaffsProps {
  enabled?: boolean;
  initialData?: StaffItem[];
  onSuccess?: (staffs: StaffItem[]) => void;
}

export default function useFetchStaffs(
  { enabled, initialData, onSuccess }: UseFetchStaffsProps = {
    enabled: true,
    initialData: [],
  }
) {
  const partyId = usePartyId();
  const { currentLocation } = useLocation();

  const { data: staffs = [], ...queryState } = useQuery({
    queryKey: ["staffs", currentLocation?.id, partyId],
    enabled: !!partyId && !!currentLocation?.id && enabled,
    initialData: () => (initialData?.length ? initialData : undefined),
    queryFn: () => {
      return StaffRepository.get({
        partyId,
        locationId: currentLocation?.id,
      })
        .then((res) => res.json())
        .then(({ data }) => {
          const staffs = data.map((staff) =>
            transformServerStaffToStaffItem(staff)
          );
          onSuccess?.(staffs);
          return staffs;
        });
    },
  });

  return {
    staffs,
    queryState,
  };
}
