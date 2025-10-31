import { isServer } from "@tanstack/react-query";
import { GetClientReviewResponse } from "src/app/[locale]/clients/models/Client";
import { createRepository } from "src/utilities/createRepository";

const ReviewRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/reviews`,
  },
  {
    getOne(api, id: string) {
      return api.get<GetClientReviewResponse[]>("", { reservation_id: id });
    },
  }
);

export default ReviewRepository;
