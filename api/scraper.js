import fetch from "node-fetch";

export default async function handler(req, res) {
  const q = req.query.q || "";
  const source = (req.query.source || "apkpure").toLowerCase();

  if (!q) {
    return res.status(200).json([]);
  }

  async function getHTML(url) {
    try {
      const r = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      return await r.text();
    } catch (e) {
      return "";
    }
  }

  let games = [];

  // ---------------- APKPURE ----------------
  if (source === "apkpure") {
    const url = `https://apkpure.com/search?q=${encodeURIComponent(q)}`;
    const html = await getHTML(url);

    const regex = /<a class="dd" href="([^"]+)".*?data-src="([^"]+)".*?<p class="p1">([^<]+)<\/p>.*?<p class="p2">([^<]*)<\/p>/gs;

    let match;
    while ((match = regex.exec(html)) !== null) {
      games.push({
        name: match[3],
        icon: match[2],
        source: "APKPure",
        extra: match[4],
        page: "https://apkpure.com" + match[1],
        download: "https://apkpure.com" + match[1],
        platform: "Android",
        description: match[4]
      });
    }
  }

  // ---------------- APKCOMBO ----------------
  if (source === "apkcombo") {
    const url = `https://apkcombo.com/search/${encodeURIComponent(q)}/`;
    const html = await getHTML(url);

    const regex = /<a class="[^"]*app[^"]*" href="([^"]+)".*?src="([^"]+)".*?title[^"]*">([^<]+)<\/div>.*?subtitle[^"]*">([^<]*)<\/div>/gs;

    let match;
    while ((match = regex.exec(html)) !== null) {
      games.push({
        name: match[3],
        icon: match[2],
        source: "APKCombo",
        extra: match[4],
        page: "https://apkcombo.com" + match[1],
        download: "https://apkcombo.com" + match[1],
        platform: "Android",
        description: match[4]
      });
    }
  }

  // ---------------- OCEAN OF GAMES ----------------
  if (source === "ocean") {
    const url = `https://oceansofgamess.com/?s=${encodeURIComponent(q)}`;
    const html = await getHTML(url);

    const regex = /<h2 class="post-title entry-title"><a href="([^"]+)"[^>]*>([^<]+)<\/a><\/h2>.*?src="([^"]+)"/gs;

    let match;
    while ((match = regex.exec(html)) !== null) {
      games.push({
        name: match[2],
        icon: match[3],
        source: "OceanOfGames",
        extra: "PC Game",
        page: match[1],
        download: match[1],
        platform: "PC",
        description: "PC Game from OceanOfGames"
      });
    }
  }

  return res.status(200).json(games);
}
