const monthMap = new Map(
  [
    ["january", 0],
    ["jan", 0],
    ["february", 1],
    ["feb", 1],
    ["march", 2],
    ["mar", 2],
    ["april", 3],
    ["apr", 3],
    ["may", 4],
    ["june", 5],
    ["jun", 5],
    ["july", 6],
    ["jul", 6],
    ["august", 7],
    ["aug", 7],
    ["september", 8],
    ["sep", 8],
    ["sept", 8],
    ["october", 9],
    ["oct", 9],
    ["november", 10],
    ["nov", 10],
    ["december", 11],
    ["dec", 11],
  ].map(([month, index]) => [month, index as number]),
);

export type ParsedDate = {
  display: string;
  iso: string;
  index: number;
};

export function formatLongDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function parseNaturalDate(input: string): ParsedDate | null {
  const dateMatch = input.match(
    /\b([0-3]?\d)(?:st|nd|rd|th)?\s+(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)\s+(\d{4})\b/i,
  );

  if (!dateMatch || dateMatch.index === undefined) {
    return null;
  }

  const day = Number(dateMatch[1]);
  const month = monthMap.get(dateMatch[2].toLowerCase());
  const year = Number(dateMatch[3]);

  if (month === undefined) {
    return null;
  }

  const date = new Date(Date.UTC(year, month, day));
  const isValidDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month &&
    date.getUTCDate() === day;

  if (!isValidDate) {
    return null;
  }

  return {
    display: formatLongDate(date),
    iso: date.toISOString(),
    index: dateMatch.index,
  };
}
