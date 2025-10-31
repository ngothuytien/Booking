"use client";

import { CloseOutlined, PlusOutlined } from "@ant-design/icons";
import { Upload, UploadProps } from "antd";
import { RcFile, UploadChangeParam, UploadFile } from "antd/lib/upload";
import classNames from "classnames";
import Image from "next/image";
import { ReactNode, useEffect, useMemo, useState } from "react";
import AppButton from "src/components/base/AppButton";
import AppCropImageModal from "src/components/base/AppCropImageModal";
import Reload from "src/components/icons/Reload";
import { useToggle } from "src/hooks/useToggle";
import { downloadFileUrlToFile } from "src/utilities/file";
import { twMerge } from "tailwind-merge";

export interface AppUploadProps extends UploadProps {}

export default function AppUpload(props: AppUploadProps) {
  return <Upload {...props} />;
}

export interface AppUploadImageDraggerProps
  extends Omit<
    AppUploadProps,
    "fileList" | "beforeUpload" | "onChange" | "accept" | "children"
  > {
  images?: AppUploadImage[];
  onChange?: (images: AppUploadImage[]) => void;
  preview?: (images: AppUploadImage[], uploadNode: JSX.Element) => ReactNode;
  renderUpload?: () => ReactNode;
  children?: (props: {
    images: AppUploadImage[];
    uploadNode: JSX.Element;
    deleteImage: (index: number) => void;
  }) => ReactNode;
  previewCols?: number;
  aspect?: number;
  canCrop?: boolean;
}

export interface AppUploadImage extends UploadFile {
  cropped?: boolean;
}

export function AppUploadImageDragger({
  images,
  onChange,
  onPreview,
  className,
  maxCount,
  preview,
  renderUpload,
  children,
  aspect = 1.49,
  previewCols = 4,
  canCrop = true,
  ...props
}: AppUploadImageDraggerProps) {
  // Handle images
  const handleImagesChange = (info: UploadChangeParam<AppUploadImage>) => {
    onChange?.([
      ...(info.fileList.map((file) => ({
        ...file,
        cropped: file.cropped ?? (canCrop ? false : true),
      })) ?? []),
    ]);
  };

  const deleteImage = (index: number) => {
    const newFiles = [...(images ?? [])];

    newFiles.splice(index, 1);

    onChange?.(newFiles);
  };

  // Handle crop image
  const [toCropImage, setToCropImage] = useState<{
    file: AppUploadImage;
    imageStr: string;
  }>();
  const {
    state: cropImageModalOpened,
    on: openCropImageModal,
    off: closeCropImageModal,
  } = useToggle();

  const croppedImages = useMemo(() => {
    return images ? images.filter((file) => file.cropped) : [];
  }, [images]);

  const handleCancelCropImage = (info: UploadChangeParam<AppUploadImage>) => {
    const fileIndex =
      images?.findIndex((file) => toCropImage?.file === file) ?? -1;
    if (fileIndex > -1) {
      const newFiles = [...(images ?? [])];

      newFiles[fileIndex] = info.fileList[info.fileList.length - 1];

      onChange?.(newFiles);
    }
  };

  const handleCropImage = async (image: string) => {
    setToCropImage(undefined);
    closeCropImageModal();
    const foundFile = images?.find((file) => toCropImage?.file === file);

    if (foundFile) {
      foundFile.cropped = true;
      foundFile.originFileObj = (await downloadFileUrlToFile(
        image,
        foundFile.name,
        "image/png"
      )) as RcFile;

      onChange?.([...(images ?? [])]);
    }
  };

  const cancelCropImage = () => {
    const foundFileIndex =
      images?.findIndex((file) => toCropImage?.file === file) ?? -1;

    if (foundFileIndex > -1) {
      deleteImage(foundFileIndex);
    }

    closeCropImageModal();
  };

  useEffect(() => {
    const file = images?.find(({ cropped }) => !cropped);

    if (file && file.originFileObj) {
      setToCropImage({
        file,
        imageStr: URL.createObjectURL(file.originFileObj),
      });
      openCropImageModal();
    } else {
      setToCropImage(undefined);
    }
  }, [images]);

  const uploadNode = (
    <Upload.Dragger
      {...props}
      accept="image/*"
      fileList={images}
      onChange={handleImagesChange}
      onPreview={onPreview}
      className={twMerge("w-full", className)}
      beforeUpload={() => false}
    >
      {renderUpload ? (
        renderUpload()
      ) : (
        <div className="flex flex-col gap-4 items-center justify-center p-4">
          <PlusOutlined />
          Upload
        </div>
      )}
    </Upload.Dragger>
  );

  return (
    <div>
      {children ? (
        children({ images: croppedImages ?? [], uploadNode, deleteImage })
      ) : (
        <>
          {(maxCount ? (croppedImages?.length ?? 0) < maxCount : true) &&
            uploadNode}
          {preview ? (
            preview(croppedImages ?? [], uploadNode)
          ) : (
            <div
              className="grid gap-4"
              style={{ gridTemplateColumns: `repeat(${previewCols}, 1fr)` }}
            >
              {(croppedImages ?? []).map((image, index) => (
                <UploadImagePreview
                  key={image.uid}
                  image={image}
                  onDelete={() => deleteImage(index)}
                  className="!w-[104px] h-[104px]"
                />
              ))}
            </div>
          )}
        </>
      )}
      <AppCropImageModal
        image={toCropImage?.imageStr}
        open={cropImageModalOpened}
        onCancel={cancelCropImage}
        onCrop={handleCropImage}
        aspect={aspect}
        footer={(crop) => (
          <div className="flex gap-4 items-center justify-center">
            <Upload
              accept="image/*"
              onChange={handleCancelCropImage}
              beforeUpload={() => false}
              showUploadList={false}
            >
              <AppButton
                className={twMerge(
                  "!bg-white !p-0 relative",
                  "!h-12 w-12 flex items-center justify-center"
                )}
              >
                <Reload className="!block text-lg" />
              </AppButton>
            </Upload>
            <AppButton
              type="primary"
              fill="outlined"
              size="xl"
              className="!bg-white [&:not(:disabled)]:hover:!bg-white !text-primary-green-100 hover:!text-primary-green-200 focus:!text-primary-green-200 sm:w-64 flex-1 sm:flex-none"
              onClick={crop}
            >
              Crop Image
            </AppButton>
          </div>
        )}
      />
    </div>
  );
}

interface PreviewProps {
  image: AppUploadImage;
  onDelete?: () => void;
  className?: string;
}

export const UploadImagePreview = ({
  image: file,
  onDelete,
  className,
}: PreviewProps) => {
  const imageLink = useMemo(() => {
    if (file.url) {
      return file.url;
    }

    if (file.originFileObj) {
      return URL.createObjectURL(file.originFileObj);
    }
  }, [file.url, file.originFileObj]);

  return (
    <div className={twMerge("rounded-lg overflow-hidden relative", className)}>
      {imageLink ? (
        <Image
          src={imageLink}
          width={300}
          height={300}
          alt="Preview"
          className="w-full h-full object-cover"
        />
      ) : null}
      <span
        className={classNames(
          "block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
          "rounded-full bg-white hover:bg-danger-100 hover:bg-opacity-75 bg-opacity-30",
          "h-8 w-8 flex justify-center items-center cursor-pointer",
          "transition-colors duration-300"
        )}
        onClick={onDelete}
      >
        <CloseOutlined className="!text-white text-xs" />
      </span>
    </div>
  );
};
