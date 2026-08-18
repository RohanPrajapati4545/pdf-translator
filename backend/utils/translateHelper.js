  const axios = require("axios");

  const MYMEMORY_URL = "https://api.mymemory.translated.net/get";
  const MYMEMORY_EMAIL = process.env.MYMEMORY_EMAIL || "";

  const LANG_CODES = {
    english: "en",
    hindi: "hi",
    urdu: "ur",
    marathi: "mr",
    punjabi: "pa",
    bengali: "bn",
    gujarati: "gu",
    kannada: "kn",
    malayalam: "ml",
    tamil: "ta",
    telugu: "te",
    odia: "or",
    assamese: "as",
  };

  const DEFAULT_SOURCE_LANG = "en";

  function splitIntoChunks(text, maxLen = 450) {
    const chunks = [];
    let current = "";
    const sentences = text.split(/(?<=[.?!।])\s+/);

    for (const sentence of sentences) {
      if ((current + sentence).length > maxLen) {
        if (current) chunks.push(current);
        current = sentence;
      } else {
        current += (current ? " " : "") + sentence;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function translateChunk(text, targetLang, sourceLang = DEFAULT_SOURCE_LANG, retries = 5) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const params = {
          q: text,
          langpair: `${sourceLang}|${targetLang}`,
        };
        if (MYMEMORY_EMAIL) {
          params.de = MYMEMORY_EMAIL;
        }

        const response = await axios.get(MYMEMORY_URL, {
          params,
          timeout: 15000,
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
          },
        });

        if (response.data && response.data.responseStatus === 429) {
          throw Object.assign(new Error("Rate limited"), { response: { status: 429 } });
        }

        if (response.data && response.data.responseData) {
          return response.data.responseData.translatedText;
        }
        throw new Error("Unexpected response from translation API.");
      } catch (err) {
        const status = err.response ? err.response.status : "no-response";
        console.error(`Translation attempt ${attempt} failed (status: ${status}):`, err.message);

        const isRetryable = !err.response || [502, 503, 504, 429].includes(err.response.status);

        if (attempt < retries && isRetryable) {
          const waitTime = attempt * 3000;
          console.log(`Retrying in ${waitTime}ms...`);
          await delay(waitTime);
          continue;
        }
        throw new Error("Translation service failed after multiple attempts. Try again in a bit.");
      }
    }
  }

  async function translateFullText(text, targetLang, sourceLang = DEFAULT_SOURCE_LANG) {
    const chunks = splitIntoChunks(text);
    const translatedChunks = [];

    for (let i = 0; i < chunks.length; i++) {
      console.log(`Translating chunk ${i + 1}/${chunks.length}...`);
      const translated = await translateChunk(chunks[i], targetLang, sourceLang);
      translatedChunks.push(translated);
      await delay(1200);
    }
    return translatedChunks.join(" ");
  }

  module.exports = {
    LANG_CODES,
    splitIntoChunks,
    translateFullText,
  };