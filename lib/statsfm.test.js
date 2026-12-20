import { test } from "node:test";
import assert from "node:assert/strict";
import { toTracks, toArtists } from "./statsfm.js";

test("stats.fm tracks and artists become the small shapes the page uses", () => {
  const tracks = toTracks({
    items: [
      {
        streams: 24,
        track: {
          name: "Skyfall (Full Length)",
          artists: [{ name: "Adele" }],
          albums: [{ image: "https://example.com/a.jpg" }],
          externalIds: { spotify: [], appleMusic: ["998791398"] },
        },
      },
      { streams: 3, track: { name: "Spotify one", artists: [], albums: [], externalIds: { spotify: ["abc"] } } },
      { track: {} },
    ],
  });
  assert.deepEqual(tracks[0], {
    title: "Skyfall (Full Length)",
    artist: "Adele",
    art: "https://example.com/a.jpg",
    streams: 24,
    url: "https://music.apple.com/song/998791398",
  });
  assert.equal(tracks[1].url, "https://open.spotify.com/track/abc");
  assert.equal(tracks.length, 2);
  assert.deepEqual(toArtists({ items: [{ streams: 128, artist: { name: "Adele", image: "http://insecure" } }] }), [
    { name: "Adele", image: "", streams: 128 },
  ]);
});
