export interface PostSendReviewEmailRequest {
  reservation_id?: string;
  party_id?: string;
  location_id?: string;
  customer_id?: string;
  subscriber_id?: string;
  customer_name?: string;
}

export interface PostSendReviewSmsRequest {
  party_id?: string;
  location_id?: string;
  subscriber_id?: string;
  reservation_id?: string;
  reservation_code?: string;
  customer_name?: string;
}
