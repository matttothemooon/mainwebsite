// Called by Fossabot's $(customapi) from the check-in reward and
// !getcheckins, with the person's real count from Fossabot's counter:
//   https://www.mattothemoon.xyz/api/checkin?id=$(user.provider_id)&login=$(user.login)&name=$(user.display_name)&count=$(count.get checkin$(user.provider_id))
// Saves the count for the homepage leaderboard and replies with the chat message.
import { getProfile } from "@/lib/storage";
import { ownLogin } from "@/lib/twitch";
import { parseRequest, recordCount, rankOf } from "@/lib/checkins";

export const dynamic = "force-dynamic";

const text = (body) => new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

// Asks Fossabot whether this request really came from it, and which channel
// and person it was for. Tokens work once and expire after 60 seconds.
async function fossabotContext(token) {
  if (!/^[A-Za-z0-9_.-]{8,200}$/.test(token || "")) return null;
  const valid = await fetch(`https://api.fossabot.com/v2/customapi/validate/${token}`, { cache: "no-store" });
  if (!valid.ok) return null;
  const { context_url: url } = await valid.json();
  if (!String(url).startsWith("https://api.fossabot.com/")) return null;
  const ctx = await fetch(url, { cache: "no-store" });
  return ctx.ok ? ctx.json() : null;
}

export async function GET(request) {
  const person = parseRequest(new URL(request.url).searchParams);
  if (!person) return text("Couldn't read the check-in count.");

  const profile = await getProfile();
  const mine = ownLogin(profile);
  // Locally there is no Fossabot, so skip the check outside production.
  if (process.env.NODE_ENV === "production") {
    const ctx = await fossabotContext(request.headers.get("x-fossabot-customapitoken")).catch(() => null);
    if (!ctx || ctx.channel?.login?.toLowerCase() !== mine) return text("This only works in my channel.");
    // Prefer the sender Fossabot reports over the link, when it has one.
    const u = ctx.message?.user;
    if (u?.provider_id) Object.assign(person, { id: u.provider_id, login: u.login || person.login, name: u.display_name || person.name });
  }

  try {
    const data = await recordCount(person);
    const rank = rankOf(data, person.id);
    const times = person.count === 1 ? "time" : "times";
    return text(`${person.name} checked in ${person.count} ${times}! #${rank} on the leaderboard: mattothemoon.xyz/#checkins`);
  } catch (err) {
    console.error("Saving check-in failed:", err.message);
    return text(`${person.name} checked in ${person.count} times!`);
  }
}
