# GEO Analysis: Shri Radha Villa Stay (shreeradhehomestay.in)

Date: 6 December 2026. Checked against the local build of the `redesign` branch. The live site still runs the older version until this branch is deployed.

## 1. GEO readiness score: 65 / 100 (after deploy)

| Area | Weight | Score | Why |
|---|---|---|---|
| Citability | 25 | 16 | Specific, quotable facts (8 minute walk, 1.2 km, ₹4,000 to ₹4,500 a night, check-in 12 PM). FAQ answers are clear but short; few 130 to 170 word answer blocks. |
| Structure | 20 | 16 | Clean headings, question-style H2/H3 on home, temple page and guide, FAQ sections, lists. Room, about and contact pages have no question headings. |
| Multi-modal | 15 | 10 | Real photos on every page with good alt text. No video on content pages, no comparison table. |
| Authority and brand | 20 | 6 | Only Instagram in `sameAs`. No Google Business Profile link, no third-party listings, 3 reviews written on the site itself, no YouTube or Reddit presence. |
| Technical | 20 | 17 | Pages render on the server, AI crawlers allowed, `llms.txt` added, sitemap and canonical tags in place. |

## 2. Platform breakdown

| Platform | Score | What decides it here |
|---|---|---|
| Google AI Overviews | 60 | Mostly cites pages already ranking in the top 10. Depends on normal ranking plus the Google Business Profile. |
| ChatGPT search | 40 | Leans on Wikipedia, directories, Reddit and review sites. The brand is not on any of them yet. |
| Perplexity | 40 | Leans on Reddit and community answers. None exist for this brand yet. |
| Bing Copilot | 50 | Uses the Bing index. Submit the site to Bing Webmaster Tools. |

## 3. AI crawler access (robots.txt)

Allowed: Googlebot, Google-Extended, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot, Applebot, and all others (`*`).
Blocked for everyone: `/admin/`, `/api/`, `/booking/success/`. This is correct.

## 4. llms.txt

Added at `/llms.txt` (`app/llms.txt/route.ts`). It is built from the database every hour, so it always carries:
- the current rooms and prices
- the address and phone numbers
- check-in and check-out times
- the main pages
- the first 10 FAQs

## 5. Brand mentions

Not checked with an external tool. From the site's own data, the only linked profile is Instagram (`instagram.com/shriradhehomestay_`). No sign of:
- Google Business Profile link
- Facebook page
- YouTube
- Reddit or Quora answers
- Travel listings (MakeMyTrip, Booking.com, Agoda, Tripadvisor, Justdial)

This is the biggest gap. AI answer engines pick businesses that other sites talk about.

## 6. Passage-level citability

Strong, already quotable:
- Home FAQ: "How far is Shri Radha Villa Stay from the Shrinathji Temple?"
- Temple page: walking time, parking, room cost questions.
- Guide: darshan timings, how to reach, Udaipur distance, best time to visit.

Missing, worth writing as 130 to 170 word self-contained answers:
- "Where to stay near Shrinathji Temple for Mangla darshan": walking route, time it takes at 5 AM, what to carry.
- "Homestay vs hotel vs dharamshala in Nathdwara": an honest comparison table (price, distance, food, family suitability).
- "Nathdwara with elderly parents": stairs, lift or no lift, ground floor rooms, autos.
- Each room page: one paragraph that says who the room suits and why, in plain sentences.

## 7. Server-side rendering

All key content (headings, room facts, prices, FAQs, schema) is in the HTML the server sends. Nothing important depends on JavaScript.

## 8. Top 5 highest-impact changes

1. **Deploy, then submit to Google.**
   - Deploy the `redesign` branch.
   - In Search Console, submit `sitemap.xml` and request indexing for the main pages.
   - Add the site to Bing Webmaster Tools; it can import from Search Console.
2. **Google Business Profile.**
   - Verify it, put the pin on the exact gate and use the exterior photo as cover.
   - Category: Homestay (secondary: Guest house, Lodging).
   - Then add its share link to the site (it fills `hasMap` and `sameAs`) and replace the approximate latitude and longitude in `lib/site-config.ts`.
3. **Real Google reviews.**
   - Send every guest the review link on WhatsApp after checkout.
   - Reviews are the strongest local ranking signal and what AI answers quote.
4. **Listings and mentions.**
   - List the villa on MakeMyTrip or Goibibo, Booking.com, Agoda, Airbnb, Tripadvisor and Justdial with the same name, address and phone.
   - Post a short room tour on YouTube and Instagram.
5. **Answer-style content.** Write the passages in section 6, and a Hindi version of the temple page ("श्रीनाथजी मंदिर के पास होमस्टे").

## 9. Schema recommendations

- `hasMap` currently points to directions to Shrinathji Temple, not to the villa. Replace it with the Google Business Profile link once it exists.
- Add the Google Business Profile, Facebook and YouTube links to `sameAs` when they exist.
- Ratings:
  - The `aggregateRating` and `review` come from testimonials typed into the site. Google does not show stars for a business's own reviews of itself (self-serving reviews).
  - Keep the testimonials as visible content. Consider dropping the rating from the schema once real Google reviews exist.
- Done in this pass:
  - Villa exterior photos (1:1, 4:3, 16:9) as the first `image` of the Hotel.
  - Villa exterior as `primaryImageOfPage`.
  - `WebSite.alternateName`.
  - `datePublished` and `dateModified` on the guide's Article.

## 10. Content reformatting suggestions

- Room pages: add 3 short questions per room, for example "Who is Radha Rani best for?", "Is there a geyser?" and "How far is it from the temple?".
- About page: name the host family and how long they have lived in Nathdwara. AI answers trust a named person more than "we".
- Contact page: add "How to reach us from the bus stand / Udaipur airport" as a short numbered list.
- Guide: keep the darshan timings current and change `UPDATED` in `app/(site)/nathdwara-guide/page.tsx` each time they are checked.

## Changes made in this pass

- Titles under about 60 characters and descriptions under about 155 characters on every page, so Google stops cutting them off.
- Home title starts with the brand. Home description is built from live room data, so it shows the correct count and starting price.
- Share and search image is now the villa exterior: `public/images/villa-exterior-*.jpg`.
- Home H1 now names the place: "homestay in Nathdwara near Shrinathji Temple".
- `www.shreeradhehomestay.in` redirects to `shreeradhehomestay.in`. Before this, both answered, so Google could see two copies.
- `/llms.txt` added. More AI crawlers named in `robots.txt`. Visible "Updated" date on the guide.
