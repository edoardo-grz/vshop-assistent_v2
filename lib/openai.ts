// lib/openai.ts
import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  console.warn(
    "ATTENZIONE: OPENAI_API_KEY non è definita. Le chiamate a OpenAI falliranno."
  );
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});
