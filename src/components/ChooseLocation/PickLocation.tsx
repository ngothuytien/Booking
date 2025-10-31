import AppButton from "src/components/base/AppButton";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppModal from "src/components/base/AppModal";
import AppRadio, { AppRadioGroup } from "src/components/base/AppRadio";
import AppTypography from "src/components/base/AppTypography";
import { useDidUpdate } from "src/hooks/useDidUpdate";
import { Location } from "src/models/Location";

interface IPickLocationModal {
  open?: boolean;
  onClose: () => void;
  value?: string;
  onChange: (id: string) => void;
  locations: Location[];
}

const PickLocationModal = ({
  open,
  onClose,
  value,
  onChange,
  locations,
}: IPickLocationModal) => {
  const [form] = AppForm.useForm();

  useDidUpdate(() => {
    form.setFieldValue("locationId", value);
  }, [value]);

  const handleClose = () => {
    onClose?.();
    form.setFieldValue("locationId", value);
  };

  return (
    <AppModal
      title={
        <AppTypography className="font-bold leading-9 text-2xl text-neutral-100">
          Select your Location
        </AppTypography>
      }
      open={open}
      closable={false}
      footer={null}
      width={400}
      centered
      destroyOnClose
      mobileStyle="bottom"
    >
      <AppForm
        form={form}
        initialValues={{ locationId: value }}
        className="relative flex-1 flex flex-col h-full"
        layout="vertical"
        onFinish={({ locationId }: { locationId: string }) => {
          onChange(locationId);
        }}
      >
        <AppFormItem noStyle shouldUpdate>
          {({ getFieldValue }) => {
            const locationId = getFieldValue("locationId");

            return (
              <AppFormItem name="locationId">
                <AppRadioGroup className="grid grid-cols-1 divide-y divide-neutral-400 -mx-6 sm:mx-0">
                  {locations.map((location, index) => {
                    return (
                      <AppRadio
                        key={index}
                        className="flex py-[11px] gap-[12px] px-6 mr-0"
                        value={location.id}
                      >
                        <div className="flex flex-col">
                          <AppTypography className="font-bold leading-[22px]">
                            {location.name}
                          </AppTypography>
                          <AppTypography className="font-normal leading-[21px] text-neutral-100">
                            {location.address}
                          </AppTypography>
                          {/* {locationId === locations[index].id && (
                            <AppTypography className="leading-[18px] font-normal text-[13px] text-primary-green-100">
                              Your current store
                            </AppTypography>
                          )} */}
                        </div>
                      </AppRadio>
                    );
                  })}
                </AppRadioGroup>
              </AppFormItem>
            );
          }}
        </AppFormItem>
        <div className="flex flex-row gap-3 mt-4 mb-6">
          <AppButton htmlType="button" onClick={handleClose} block>
            Cancel
          </AppButton>
          <AppButton htmlType="submit" type="primary" block>
            Continue
          </AppButton>
        </div>
      </AppForm>
    </AppModal>
  );
};

export default PickLocationModal;
