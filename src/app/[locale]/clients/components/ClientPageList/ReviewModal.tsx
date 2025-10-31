import { useMemo } from "react";
import {
  ClientReservation,
  ClientReservationItem,
  ClientReview,
  ReviewDisplay,
} from "src/app/[locale]/clients/models/Client";
import AppModal from "src/components/base/AppModal";
import AppRate from "src/components/base/AppRate";

interface ReviewModalProps {
  open?: boolean;
  onCancel?: () => void;
  reservation: ClientReservation;
  review: ClientReview;
}

const ReviewModal = ({
  open,
  onCancel,
  reservation,
  review,
}: ReviewModalProps) => {
  const reviewDisplayData = useMemo(() => {
    if (!reservation) return null;

    return reservation.items.reduce(
      (acc: ReviewDisplay, item: ClientReservationItem) => {
        if (!acc[item.staff_id]) {
          acc[item.staff_id] = {
            staffName: item.staff_name,
            products: [item.product_name],
          };
        } else {
          acc[item.staff_id].products.push(item.product_name);
        }
        return acc;
      },
      {}
    );
  }, [reservation]);

  return (
    <AppModal
      open={open}
      onCancel={onCancel}
      footer={null}
      width={450}
      mobileStyle="bottom"
      centered
    >
      <h4 className="text-lg block font-bold mb-6">Client Comment</h4>

      {reviewDisplayData &&
        Object.entries(reviewDisplayData).map(([staffId, item]) => (
          <div key={staffId} className="mt-2">
            <div className="flex">
              <label className="text-[15px] text-neutral-200">
                Staff:&nbsp;
              </label>
              <p className="text-[15px] font-bold">{item.staffName}</p>
            </div>

            {item.products.map((productName, productIndex) => (
              <div className="flex" key={productIndex}>
                <label className="text-[15px] text-neutral-200">
                  Service:&nbsp;
                </label>
                <p className="text-[15px] font-bold">{productName}</p>
              </div>
            ))}
          </div>
        ))}

      <AppRate
        disabled
        defaultValue={review.score}
        rate={review.score}
        className="mx-auto mt-4 mb-6"
      />

      {review.comments && (
        <div>
          <hr className="border-neutral-400"></hr>

          <p className="text-[15px] block font-bold mb-1 mt-4">Comment: </p>
          <p>{review.comments}</p>
        </div>
      )}
    </AppModal>
  );
};

export default ReviewModal;
