// Live music search using Apple's iTunes Search API.
//
// Why iTunes and not Spotify: Spotify's search/catalog API requires a
// client id + secret exchanged for an access token — that exchange has to
// happen on a server, because a secret shipped in frontend JS is public to
// anyone who opens devtools. This project has no backend, so wiring Spotify
// in directly here would either break on load or leak the secret. If you
// add a small server later, Spotify becomes an easy swap (see README).
//
// iTunes Search API: https://performance-partners.apple.com/search-api
// - Free, no API key or auth required
// - CORS-enabled, so it can be called straight from the browser
// - Returns real artist/track/artwork metadata plus a 30-second preview clip
//   (that preview-only limitation is the trade-off of a keyless, backend-free API)

const ITUNES_ENDPOINT = 'https://itunes.apple.com/search'

function msToSeconds(ms) {
  return Math.round((ms || 0) / 1000)
}

// Deterministic pick from our 5-color theme so API results still fit the
// app's palette even though iTunes doesn't send a "brand color".
const PALETTE = ['purple', 'blue', 'green', 'red', 'grey']
function colorForId(id) {
  const n = String(id).split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return PALETTE[n % PALETTE.length]
}

function mapResult(item) {
  const id = `itunes-${item.trackId}`
  return {
    id,
    title: item.trackName,
    artist: item.artistName,
    album: item.collectionName,
    duration: msToSeconds(item.trackTimeMillis),
    color: colorForId(id),
    artwork: item.artworkUrl100?.replace('100x100', '300x300'),
    src: item.previewUrl,
    lyrics: [],
    source: 'itunes',
    previewOnly: true,
  }
}

export async function searchOnline(query, { limit = 20, signal } = {}) {
  const q = query.trim()
  if (!q) return []

  const url = `${ITUNES_ENDPOINT}?term=${encodeURIComponent(q)}&media=music&entity=song&limit=${limit}`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`Search failed (${res.status})`)
  const data = await res.json()
  return (data.results || [])
    .filter((item) => item.previewUrl)
    .map(mapResult)
}
