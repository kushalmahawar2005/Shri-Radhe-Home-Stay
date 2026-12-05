import type { Testimonial } from "@/lib/site-config";

/**
 * Topics guests bring up, found by the words in their reviews. A topic's score
 * is the average star rating of the reviews that mention it, so every number
 * shown comes from real reviews rather than being typed in by hand.
 */
export const REVIEW_TOPICS = [
  { key: "Cleanliness", icon: "SprayCan", re: /clean|spotless|hygien|tidy|neat/i },
  { key: "Location", icon: "MapPin", re: /location|close to|near|walk|temple|darshan/i },
  { key: "Hospitality", icon: "HeartHandshake", re: /\bhosts?\b|staff|polite|helpful|warm|hospitab|welcom/i },
  { key: "Peaceful", icon: "Flower2", re: /peace|quiet|calm|serene/i },
  { key: "Comfort", icon: "BedDouble", re: /comfort|home away|cosy|cozy|spacious/i },
  { key: "Facilities", icon: "Droplets", re: /hot water|parking|wi-?fi|amenit/i },
  { key: "Value", icon: "Tag", re: /price|value|worth|afford|budget/i },
] as const;

export type ReviewSummary = {
  count: number;
  average: number;
  /** Reviews per star, index 0 = 5 stars … index 4 = 1 star. */
  distribution: number[];
  topics: { key: string; icon: string; mentions: number; score: number }[];
  guestFavourite: boolean;
};

const validRating = (t: Testimonial) => {
  const r = Number(t.rating);
  return r >= 1 && r <= 5 ? r : null;
};

export function summarizeReviews(reviews: Testimonial[]): ReviewSummary {
  const rated = reviews.map(validRating).filter((r): r is number => r !== null);
  const average = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : 0;
  const distribution = [5, 4, 3, 2, 1].map((star) => rated.filter((r) => Math.round(r) === star).length);

  const topics = REVIEW_TOPICS.map((topic) => {
    const matching = reviews.filter((t) => topic.re.test(t.quote));
    const scores = matching.map(validRating).filter((r): r is number => r !== null);
    return {
      key: topic.key,
      icon: topic.icon,
      mentions: matching.length,
      score: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
    };
  })
    .filter((t) => t.mentions > 0)
    .sort((a, b) => b.mentions - a.mentions);

  return {
    count: reviews.length,
    average,
    distribution,
    topics,
    guestFavourite: rated.length >= 3 && average >= 4.5,
  };
}

/** "5.0", "4.83" — one decimal for whole numbers, two otherwise, like booking sites. */
export function formatRating(n: number) {
  const two = n.toFixed(2);
  return two.endsWith("0") ? n.toFixed(1) : two;
}
