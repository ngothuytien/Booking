"use client";

import { ReactElement, useCallback, useState } from "react";
import Cropper, { Area } from "react-easy-crop";
import AppButton from "src/components/base/AppButton";
import AppModal from "src/components/base/AppModal";
import AppSpace from "src/components/base/AppSpace";
import getCroppedImg from "src/utilities/image";
import tw, { styled } from "twin.macro";

interface AppCropImageModalProps {
  image?: string;
  open?: boolean;
  aspect?: number;
  onCancel?: () => void;
  onCrop?: (image: string) => void;
  footer?: (cropImage: () => void) => ReactElement;
}

const AppCropImageModal = ({
  image,
  open,
  onCancel,
  onCrop,
  footer,
  aspect = 1.49,
}: AppCropImageModalProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area>();
  const [isCropping, setIsCropping] = useState(false);

  const onCropComplete = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const onOk = useCallback(async () => {
    try {
      if (!image || !croppedAreaPixels || isCropping) {
        return;
      }

      setIsCropping(true);
      const croppedImage = await getCroppedImg(
        image,
        croppedAreaPixels,
        rotation
      );
      setIsCropping(false);
      croppedImage && onCrop?.(croppedImage);
    } catch (e) {
      console.error(e);
    }
  }, [croppedAreaPixels, rotation, isCropping]);

  return (
    <StyledModal
      open={open}
      onCancel={onCancel}
      title="Adjust Photo"
      footer={
        <div>
          <p className="text-center text-sm text-neutral-300 mb-8">
            Adjust the size of the grid to crop your image.
            <br />
            You can also drag your photo to reposition it.
          </p>
          {footer ? (
            footer(onOk)
          ) : (
            <AppSpace className="w-full justify-center">
              <AppButton
                type="primary"
                fill="outlined"
                className="!bg-white [&:not(:disabled)]:hover:!bg-white !text-primary-green-100 hover:!text-primary-green-200 focus:!text-primary-green-200 sm:w-64 flex-1 sm:flex-none"
                onClick={onOk}
                disabled={isCropping}
              >
                Crop Image
              </AppButton>
            </AppSpace>
          )}
        </div>
      }
    >
      <div className="relative w-[80vmin] h-[80vmin] sm:h-[54vmin] sm:w-[54vmin] mx-auto">
        <Cropper
          image={image}
          crop={crop}
          rotation={rotation}
          zoom={zoom}
          aspect={aspect}
          onCropChange={setCrop}
          onRotationChange={setRotation}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
          showGrid
        />
      </div>
    </StyledModal>
  );
};

export default AppCropImageModal;

const StyledModal = styled(AppModal)`
  ${tw`mx-0 h-[100dvh] !top-0`};
  max-width: 100vw !important;
  width: 100vw !important;
  padding: 0 !important;

  .ant-modal-content {
    ${tw`flex flex-col !w-screen !min-h-[100dvh] !rounded-none !bg-neutral-100 !text-white !p-4 sm:!p-8`};

    .ant-modal-close {
      ${tw`text-white text-base left-4 sm:left-8 top-[1.1rem] sm:top-[2.1rem] right-auto hover:text-white-bg`};

      & + .ant-modal-header {
        ${tw`pl-10`};
      }
    }

    .ant-modal-header {
      ${tw`bg-transparent text-white mb-10`};
      .ant-modal-title {
        ${tw`text-white text-lg`};
      }
    }

    .ant-modal-body {
      ${tw`
        flex-grow flex items-center justify-center
        max-h-[calc(100dvh-220px)]
        sm:max-h-[auto]
        overflow-hidden
      `};
    }
  }
`;
