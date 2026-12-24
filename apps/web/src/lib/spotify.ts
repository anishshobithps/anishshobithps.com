import { ENV } from "varlock/env";
import { unstable_cache } from "next/cache";

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const NOW_PLAYING_ENDPOINT =
    "https://api.spotify.com/v1/me/player/currently-playing";
const RECENTLY_PLAYED_ENDPOINT =
    "https://api.spotify.com/v1/me/player/recently-played?limit=1";
const SPOTIFY_TIMEOUT_MS = 4000;

type SpotifyTrack = {
    name: string;
    artists: Array<{ name: string }>;
    album: { images: Array<{ url: string }> };
    external_urls: { spotify: string };
};

export type NowPlayingData =
    | {
        isPlaying: boolean;
        title: string;
        artist: string;
        albumArt: string | null;
        songUrl: string;
    }
    | { isPlaying: false; title: null; artist: null; albumArt: null; songUrl: null };

async function getAccessToken(): Promise<string> {
    const basic = Buffer.from(
        `${ENV.SPOTIFY_CLIENT_ID}:${ENV.SPOTIFY_CLIENT_SECRET}`,
    ).toString("base64");

    const res = await fetch(TOKEN_ENDPOINT, {
        method: "POST",
        signal: AbortSignal.timeout(SPOTIFY_TIMEOUT_MS),
        headers: {
            Authorization: `Basic ${basic}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: ENV.SPOTIFY_REFRESH_TOKEN ?? "",
        }),
    });

    const json = (await res.json()) as {
        access_token?: string;
        error?: string;
        error_description?: string;
    };

    if (!res.ok || !json.access_token) {
        throw new Error(
            `Spotify token refresh failed (${res.status}): ${json.error ?? "unknown"}${json.error_description ? ` - ${json.error_description}` : ""}`,
        );
    }

    return json.access_token;
}

export const getNowPlaying = unstable_cache(
    async (): Promise<NowPlayingData> => {
        try {
            const accessToken = await getAccessToken();
            const headers = { Authorization: `Bearer ${accessToken}` };
            const request = () => ({ headers, signal: AbortSignal.timeout(SPOTIFY_TIMEOUT_MS) });

            const res = await fetch(NOW_PLAYING_ENDPOINT, request());

            if (res.status === 204 || res.status >= 400) {
                const recentRes = await fetch(RECENTLY_PLAYED_ENDPOINT, request());
                if (!recentRes.ok)
                    return { isPlaying: false, title: null, artist: null, albumArt: null, songUrl: null };

                const recent = (await recentRes.json()) as {
                    items: Array<{ track: SpotifyTrack }>;
                };
                const track = recent.items[0]?.track;
                if (!track)
                    return { isPlaying: false, title: null, artist: null, albumArt: null, songUrl: null };

                return {
                    isPlaying: false,
                    title: track.name,
                    artist: track.artists.map((a) => a.name).join(", "),
                    albumArt: track.album.images[0]?.url ?? null,
                    songUrl: track.external_urls.spotify,
                };
            }

            const data = (await res.json()) as {
                is_playing: boolean;
                item: SpotifyTrack | null;
            };
            if (!data.item)
                return { isPlaying: false, title: null, artist: null, albumArt: null, songUrl: null };

            return {
                isPlaying: data.is_playing,
                title: data.item.name,
                artist: data.item.artists.map((a) => a.name).join(", "),
                albumArt: data.item.album.images[0]?.url ?? null,
                songUrl: data.item.external_urls.spotify,
            };
        } catch (error) {
            console.error("[spotify] now-playing lookup failed:", error);
            return { isPlaying: false, title: null, artist: null, albumArt: null, songUrl: null };
        }
    },
    ["spotify-now-playing"],
    { revalidate: 60 },
);
