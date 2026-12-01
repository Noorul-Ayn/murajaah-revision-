# Changelog

## 1.0.0 — 2026-11-06

First release.

- An easy, friendly design: large pressable buttons, soft colours with one colour per quiz mode, simple grades (Perfect!, Almost, Not yet), a star burst on a perfect answer and stars on the summary. Optional name greeting.
- Home: today's date (Hijri and Gregorian), what's due, today's answers and streak, start revising in one tap, continue reading, your recitation, and a memorization strength strip.
- Seven quiz modes: continue the ayah, start of a rub', name the rub', link the quarters, where on the page, from the meaning, and tell them apart.
- Where on the page: tap the line an ayah begins on in a drawing of the open 15-line Madinah mushaf, for the 1405 AH or the 1421 AH print (chosen in Settings; page numbers throughout follow it).
- Similar ayahs found from your own slips while reciting aloud, compared word by word and saved as pairs to practise.
- From the meaning: recite an ayah from its English meaning.
- The mushaf as printed: every page drawn with the same 15 lines as your print, with titles and basmalas in place; or flowing text, or text with the translation.
- Daily reminder: one push notification a day at a chosen time with the number of questions due (Supabase Edge Function and scheduled job; web push implemented on Web Crypto, checked against RFC 8291).
- A plain-language privacy page, and Report a problem links that open a prefilled GitHub issue.
- Colours: four calm themes in Settings, Amethyst (the default), Sunrise, Fig and Olive Grove, each with a light and a dark version. Only colours change. Mistakes and weak memory stay rose-red in every theme, and a test checks the contrast of text, the Qur'an and every highlight in all eight combinations.
- Answers sync packed, up to 500 to a row, about 15 bytes an answer instead of about 200 (run `20261201000000_answer_batches.sql`; until then answers sync as before).
- Recordings stay on the device unless "Keep my recordings in my account" is turned on.
- Keeping progress safe: the app asks the browser to keep its storage after the first finished session, Settings shows what the browser decided, iPhone users are told about adding to the Home Screen, and people without an account get a backup suggestion at most once a month.
- Optional deploy to Cloudflare Pages, and a banner on the old address that helps people take their progress along.
- Support Murajaah, under Settings → About: the app's promises (free, no ads, nothing locked, no advantages for supporters), what support pays for, and the running costs from `src/data/support.json`. The button appears once `VITE_SUPPORT_URL` is set.
- Listening in the mushaf: tap any ayah, or the play button on a surah's title, to play from there; a surah opened from the list plays from its own start; the page scrolls to follow the ayah being recited.
- Choose what you've memorized by juz, hizb, surah or ayah range.
- Spaced repetition (FSRS) per ayah and per quarter, weakest first; missed items return within the session.
- Progress map of all 240 quarters.
- The full mushaf: surah and juz index, the 604 Madani pages read one by one (buttons, swipe, arrow keys, go to page), with the last page remembered.
- Optional English translation in the reader, ayah by ayah: Saheeh International or Pickthall.
- Recite aloud: the app follows your recitation word by word, plays a warning tone and vibrates on a wrong or skipped word, shows the right word, and suggests a grade. Starting from the beginning of the ayah or going back over it isn't a mistake; you can keep reciting past the verse and every ayah recited in full is recorded; Next question keeps the microphone on.
- Listen to 14 reciters in the mushaf, ayah by ayah, with highlighting, automatic page turns, repeat and speed.
- Your recitation: recite whole surahs from memory; three clean recitations on different days unlock recording a surah; only a take with no slips can be saved; recordings are private (device and a private storage folder in your account) and play as the reciter "You".
- Arabic and English interface with right-to-left layout; light and dark themes in a soft amethyst palette.
- Works offline and installs as an app.
- Optional accounts with email sign-in (link or code) and conflict-free sync across devices (Supabase).
- Backup download and restore.
- Tanzil Uthmani text (Hafs), with boundaries checked against in-text rub' signs and quran.com.
