import { getRequestBody, headerToObject } from "src/app/api/[...slug]/route";

async function makeRequest(request: Request) {
  const url = new URL(request.url);
  const headers = new Headers(
    headerToObject(request.headers, ["content-type"])
  );
  headers.append("X-Api-Key", process.env.API_KEY ?? "");
  const body = await getRequestBody(request);

  return fetch(
    `${process.env.NEXT_PUBLIC_NOTIFICATION_ENDPOINT}${url.pathname.replace(
      /^\/api/,
      "/api/v1"
    )}${url.search}`,
    {
      method: request.method,
      body,
      headers,
    }
  );
}

async function handleRequest(request: Request) {
  if (request.method.toLowerCase() === "options") {
    return new Response(null, {
      status: 200,
      statusText: "OK",
    });
  }

  const res = await makeRequest(request);

  const nextResponse = new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
  });

  return nextResponse;
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
export const OPTIONS = handleRequest;
