import { isServer } from "@tanstack/react-query";
import { PostSendReviewSmsRequest } from "src/models/Review";
import { createRepository } from "src/utilities/createRepository";
import { v4 } from "uuid";

const SmsRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/events`,
  },
  {
    sendReviewSms(api, data: PostSendReviewSmsRequest) {
      return api.post<any>("", {
        id: v4(),
        party_id: data.party_id,
        location_id: data.location_id,
        delivery_method: "SMS",
        entity_type: "REVIEWS",
        event_type: "REQUEST",
        subscriber_id: data?.subscriber_id,
        data: `{"reservation_id": "${data?.reservation_id}", "ref": "${data?.reservation_code}", "customer_name": "${data?.customer_name}"}`,
      });
    },
  }
);

export default SmsRepository;
