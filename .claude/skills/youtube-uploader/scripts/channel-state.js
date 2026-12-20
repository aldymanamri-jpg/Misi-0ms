// Print the channel's uploads as JSON lines {title, description}, so a fresh
// session can tell which TikTok IDs were already used and which number is next.
// Uses YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET / YOUTUBE_REFRESH_TOKEN.
const { google } = require("googleapis");
require("dotenv").config({ path: __dirname + "/.env" });

async function main() {
  const auth = new google.auth.OAuth2(process.env.YOUTUBE_CLIENT_ID, process.env.YOUTUBE_CLIENT_SECRET);
  auth.setCredentials({ refresh_token: process.env.YOUTUBE_REFRESH_TOKEN });
  const yt = google.youtube({ version: "v3", auth });
  const ch = await yt.channels.list({ part: ["contentDetails"], mine: true });
  const uploads = ch.data.items[0].contentDetails.relatedPlaylists.uploads;
  let pageToken;
  do {
    const r = await yt.playlistItems.list({ part: ["snippet"], playlistId: uploads, maxResults: 50, pageToken });
    for (const it of r.data.items || []) {
      console.log(JSON.stringify({ title: it.snippet.title, description: it.snippet.description }));
    }
    pageToken = r.data.nextPageToken;
  } while (pageToken);
}

main().catch((e) => { console.error("channel-state failed:", e.message); process.exit(1); });
