// src/backend/common.ts
import { NextResponse } from "next/server";
import type { NextApiResponse } from "next";

export function getPayloadFromEvent(event: any): any {
  let params = {};

  try {
    if (event.hasOwnProperty("body") && event.body) {
      if (typeof event.body === "string") {
        params = JSON.parse(event.body);
      } else {
        params = event.body;
      }
    }
  } catch (err) {
    params = event.body || {};
  }

  let queryStringParameters: any = {};
  try {
    if (event.hasOwnProperty("query") && event.query) {
      queryStringParameters = event.query;
    } else if (event.hasOwnProperty("queryStringParameters") && event.queryStringParameters) {
      if (typeof event.queryStringParameters === "string") {
        queryStringParameters = JSON.parse(event.queryStringParameters);
      } else {
        queryStringParameters = event.queryStringParameters;
      }
    }
  } catch (err) {
    queryStringParameters = event.queryStringParameters || {};
  }

  if (event.hasOwnProperty("params") && event.params) {
    Object.assign(params, event.params);
  }

  if (queryStringParameters.hasOwnProperty("params") && typeof queryStringParameters.params === "string" && queryStringParameters.params) {
    try {
      queryStringParameters.params = JSON.parse(queryStringParameters.params);
    } catch (e) {
      // ignore
    }
  }

  return Object.assign(params, queryStringParameters);
}

export function responseBuilder(res: any, is_success: boolean, status_code: number, data: any = null, pagination: any = null, error_code: string | null = null) {
  const response = {
    status_code: status_code.toString(),
    is_success: is_success,
    error_code: error_code,
    data: data,
    pagination: pagination
  };

  // If res is a NextResponse, return JSON
  if (res && typeof (res as any).status === "function") {
    return res.status(status_code).json(response);
  }

  return response;
}
