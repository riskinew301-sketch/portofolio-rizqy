import { NextResponse } from "next/server";
import { createSpotifyService } from "@/lib/spotify";

export const dynamic = "force-dynamic";

const spotify = createSpotifyService({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
  refreshToken: process.env.SPOTIFY_REFRESH_TOKEN,
});

export async function GET() {
  return NextResponse.json(await spotify.getPlayback(), {
    headers: { "Cache-Control": "no-store" },
  });
}
