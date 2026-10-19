export const REQUEST_QUEUES = ["all", "website", "chatbot", "staff"] as const;
export type RequestQueue = (typeof REQUEST_QUEUES)[number];

export function parseRequestQueue(value: unknown): RequestQueue {
  return REQUEST_QUEUES.find((queue) => queue === value) ?? "all";
}

export function filterRequests<T extends { source: string; service_type: string; follow_up_stage: string | null }>(
  requests: T[], queue: RequestQueue, service: string, stage: string,
) {
  return requests.filter((request) =>
    (queue === "all" || request.source === queue) &&
    (service === "all" || request.service_type === service) &&
    (stage === "all" || (request.follow_up_stage ?? "new") === stage),
  );
}