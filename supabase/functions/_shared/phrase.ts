// Generado con node scripts/frases.mjs. No editar a mano.
export function phraseName(value: unknown){
  const first=typeof value==='string'?value.trim().split(/\s+/)[0]:'';
  return Array.from(first.replace(/[^\p{L}\p{M}\p{N}'-]/gu,'')).slice(0,30).join('')
}
export const validLanguage = (lang: unknown): lang is string => typeof lang === "string" && ["es","en","fr","de","it","pt","no","ru","ar","zh"].includes(lang);
