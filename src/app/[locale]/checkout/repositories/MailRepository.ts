import { isServer } from "@tanstack/react-query";
import { PostSendReviewEmailRequest } from "src/models/Review";
import { createRepository } from "src/utilities/createRepository";
import { v4 } from "uuid";

const MailRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/events`,
  },
  {
    sendMailReceipt(api, data, mailInfo) {
      const { location_id, party_id, subscriber, title } = mailInfo;

      return api.post<any>("", {
        id: v4(),
        party_id,
        delivery_method: "EMAIL",
        entity_type: "CHECKOUTS",
        event_type: "COMPLETE",
        entity_state_type: "SUCCEED",
        title: title,
        subscriber_id: subscriber,
        data: JSON.stringify(data),
      });
    },
    sendReviewMail(api, data: PostSendReviewEmailRequest) {
      return api.post<any>("", {
        id: v4(),
        party_id: data.party_id,
        location_id: data.location_id,
        delivery_method: "EMAIL",
        entity_type: "REVIEWS",
        event_type: "REQUEST",
        title: "Please review your recent booking with us",
        subscriber_id: data?.subscriber_id,
        data: `{"reservation_id": "${data?.reservation_id}","customer_name": "${data?.customer_name}"}`,
      });
    },
  }
);

export default MailRepository;
