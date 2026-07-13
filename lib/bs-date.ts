import NepaliDate from 'nepali-date-converter'

// Nepal Standard Time is UTC+5:45 — around midnight the UTC date can be a day
// off from the local date, so we resolve "today" in Asia/Kathmandu.
export function todayInNepal(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
  }).format(new Date())
}

const DEVANAGARI = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९']

export function toDevanagariDigits(input: number | string): string {
  return String(input).replace(/\d/g, (d) => DEVANAGARI[Number(d)])
}

// e.g. 'आइतबार, १५ श्रावण २०८१'
export function formatBSToday(): string {
  const nd = new NepaliDate(new Date())
  return nd.format('ddd, DD MMMM YYYY', 'np')
}

// HH:MM:SS in Nepal Standard Time — the shape Postgres `time` accepts.
export function nepalTimeString(): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date())
}
