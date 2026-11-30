# My Quran Garden (First Surahs)

A web app that helps children learn short parts of the Quran one surah at a time: Al-Fatihah, Juz 30 (surahs 78 to 114) and Ayat al-Kursi.

Modes: Review, Listen & Repeat, Hide & Reveal, Memorize, Words, Games and Meaning, with four reciters, a daily plan, and two designs (Andalus and Clean).

## Two pages

- `index.html`: English interface, with meanings, word meanings and stories.
- `ar.html`: Arabic interface, right-to-left, with no meanings (the Meaning tab, the EN buttons, word meanings and the meaning games are left out).

Both pages tell browsers not to translate them. Automatic translation rewrote the Quran text on screen, changing letters and marks.

## Running it

It is a static site: `index.html` plus the audio in `a40/`. There is no server, account or tracking. Stars, the plan and settings are saved only in each visitor's own browser.

To host it with GitHub Pages: Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`.

## Please check before sharing widely

- The **simplified meanings**, **word meanings**, **stories and lessons**, and the **vowel marks on the surah names** were written by an AI (Claude). They are not an official translation and may contain mistakes. Please have a teacher review them.
- Ayat al-Kursi is one verse, shown in nine parts. The audio was cut at each reciter's own pauses; in three places a reciter does not pause, so the cut is mid-breath.
- The recitation cuts have not been checked by ear.

## Sources

- **Published translation:** Maulana Wahiduddin Khan, *The Quran* (Goodword Books), which the publisher states is copyright free.
- **Arabic text:** Uthmani script, from the `quran-json` package.
- **Recitations:** Mishary Alafasy, Mahmoud Al-Husary (two styles) and Muhammad Siddiq Al-Minshawi, from Quran.com and EveryAyah. The terms for re-hosting these recordings have not been confirmed.
- **Word timings:** Quran.com.
- **Fonts:** Amiri Quran, El Messiri, Nunito Sans and Inter, loaded from Google Fonts.

## Files

- `index.html`, `ar.html`: the whole app in each language (built from the parts in `source/`, with the text and timings embedded; `source/ar_dict.py` holds the Arabic interface text).
- `a40/<reciter>/<surah>.mp3`: one audio file per surah per reciter.
- `source/`: the HTML/CSS and JavaScript parts, for reading and editing.
