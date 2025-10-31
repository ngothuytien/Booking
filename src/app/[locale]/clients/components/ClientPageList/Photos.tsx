import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Fragment, useEffect, useRef, useState } from "react";
import { ClientImage } from "src/app/[locale]/clients/models/Client";
import ClientRepository from "src/app/[locale]/clients/repositories/ClientRepository";
import {
  AppUploadImage,
  AppUploadImageDragger,
  UploadImagePreview,
} from "src/components/base/AppUpload";
import useNotification from "src/hooks/useNotification";

interface ClientDetailsPhotosProps {
  images: ClientImage[];
  clientId: string;
}

const defaultImages: ClientImage[] = [];

const ClientDetailsPhotos = ({
  images: inputImages = defaultImages,
  clientId,
}: ClientDetailsPhotosProps) => {
  const [images, setImages] = useState<AppUploadImage[]>([]);
  const notification = useNotification();

  // Handle mutate client images
  const queryClient = useQueryClient();
  const addImagesMutation = useMutation({
    mutationKey: ["clients", clientId, "images", "add"],
    mutationFn: (images: File[]) => {
      return ClientRepository.addImage(clientId, images).then((response) => {
        if (response.ok) {
          return queryClient.invalidateQueries({
            queryKey: ["clients", clientId],
          });
        }
      });
    },
    onError: (_, images) => {
      notification.error({
        message: "Upload photo failed",
      });

      setImages((currentImages) =>
        currentImages.filter((image) =>
          image.originFileObj ? !images.includes(image.originFileObj) : true
        )
      );
    },
  });
  const removeImageMutation = useMutation({
    mutationKey: ["clients", clientId, "images", "delete"],
    mutationFn: (imageId: string) => {
      return ClientRepository.removeImage(clientId, imageId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["clients", clientId],
      });
    },
    onError: () => {
      notification.error({
        message: "Delete photo failed",
      });
    },
  });
  const isAddingRef = useRef(addImagesMutation.isPending);
  isAddingRef.current = addImagesMutation.isPending;

  useEffect(() => {
    setImages(
      inputImages.map((image) => {
        const urlParts = image.url.split("/");
        return {
          uid: image.id,
          url: image.url,
          name: urlParts[urlParts.length - 1],
          cropped: true,
        };
      })
    );
  }, [inputImages]);

  useEffect(() => {
    const shouldUploadImages = images.filter((image) => {
      return !image.url && image.cropped && image.originFileObj;
    });
    const toUploadImages = shouldUploadImages.map(
      (image) => image.originFileObj!
    );
    console.log(shouldUploadImages);

    toUploadImages.length > 0 && addImagesMutation.mutate(toUploadImages);
  }, [images]);

  return (
    <AppUploadImageDragger
      showUploadList={false}
      images={images}
      onChange={setImages}
      aspect={1}
      disabled={addImagesMutation.isPending}
      renderUpload={() => (
        <div className="flex flex-col gap-4 items-center justify-center p-4">
          {addImagesMutation.isPending ? (
            <>
              <LoadingOutlined spin />
              Uploading...
            </>
          ) : (
            <>
              <PlusOutlined />
              Upload
            </>
          )}
        </div>
      )}
    >
      {({ images, uploadNode, deleteImage }) => {
        return (
          <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 mt-4">
            {uploadNode}
            {images.map((image, index) =>
              image.url ? (
                <UploadImagePreview
                  key={image.uid}
                  image={image}
                  onDelete={() => {
                    deleteImage(index);
                    removeImageMutation.mutateAsync(image.uid);
                  }}
                />
              ) : (
                <Fragment key={image.uid} />
              )
            )}
          </div>
        );
      }}
    </AppUploadImageDragger>
  );
};

export default ClientDetailsPhotos;
