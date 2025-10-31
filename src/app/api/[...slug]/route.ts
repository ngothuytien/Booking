import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "src/lib/auth";

async function makeRequest(request: Request) {
  const session = await getServerSession(authOptions);

  const url = new URL(request.url);

  const headers = new Headers(
    headerToObject(request.headers, ["authorization", "content-type"])
  );
  headers.append("X-Api-Key", process.env.API_KEY ?? "");
  if (session?.user.accessToken) {
    headers.append("Authorization", `Bearer ${session.user.accessToken}`);
  }

  const body = await getRequestBody(request);

  if (body instanceof FormData) {
    headers.delete("content-type");
  }

  return fetch(
    `${process.env.NEXT_PUBLIC_API_ENDPOINT}${url.pathname.replace(
      /^\/api/,
      ""
    )}${url.search}`,
    {
      method: request.method,
      body,
      headers,
    }
  );
}

export function headerToObject(header: Headers, includes?: string[]) {
  const result: Record<string, any> = {};

  header.forEach((val, key) => {
    if (!includes || includes.includes(key)) {
      result[key] = val;
    }
  });

  return result;
}

export async function getRequestBody(request: Request) {
  const contentType = request.headers.get("content-type");
  const method = request.method.toLowerCase();
  if (["get", "options", "delete"].includes(method)) {
    return Promise.resolve(undefined);
  }

  const textTypeRegex = [
    /^application\/((.*?)\+)?json$/,
    /^application\/x-www-form-urlencoded$/,
  ];

  if (textTypeRegex.some((regex) => regex.test(contentType || ""))) {
    return request.text();
  }

  return request.formData();
}

async function handleRequest(request: Request) {
  if (request.method.toLowerCase() === "options") {
    return new Response(null, {
      status: 200,
      statusText: "OK",
    });
  }

  try {
    const res = await makeRequest(request);

    const nextResponse = new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
    });

    return nextResponse;
  } catch (error) {
    console.error("API Error", error);
    return NextResponse.json(
      {
        error:
          typeof error === "object" && error !== null && "message" in error
            ? error.message
            : error,
      },
      { status: 500, statusText: "Internal Server Error" }
    );
  }
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
export const OPTIONS = handleRequest;
