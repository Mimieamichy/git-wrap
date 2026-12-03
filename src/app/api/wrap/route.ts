import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import {
  fetchGitHubWrapData,
  GitHubWrapFetchError,
} from "@/lib/github/graphql";
import type { WrapError } from "@/types/github-wrap";

export async function GET(req: NextRequest) {
  const isSecure =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.nextUrl.protocol === "https:";

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    secureCookie: isSecure,
  });

  const accessToken =
    token && typeof token.accessToken === "string" ? token.accessToken : null;

  if (!accessToken) {
    const error: WrapError = {
      code: "UNAUTHORIZED",
      title: "NO COIN INSERTED",
      message: "You are not signed in with GitHub.",
      hint: "Press Start to sign in with GitHub.",
    };
    return NextResponse.json({ ok: false, error }, { status: 401 });
  }

  try {
    const data = await fetchGitHubWrapData(accessToken);
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    if (err instanceof GitHubWrapFetchError) {
      return NextResponse.json(
        { ok: false, error: err.wrapError },
        { status: err.status },
      );
    }

    const fallback: WrapError = {
      code: "API_ERROR",
      title: "SIGNAL LOST",
      message: "Unexpected error while loading your GitHub Wrap.",
      hint: "Retry in a moment or switch to Demo Mode.",
    };
    return NextResponse.json({ ok: false, error: fallback }, { status: 500 });
  }
}
