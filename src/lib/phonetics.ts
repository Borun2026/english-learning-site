import type { PhonemesFile } from './types'
import { fetchJson } from './fetchJson'

const BASE = import.meta.env.BASE_URL + 'content/phonetics/'

let cache: PhonemesFile | null = null

export async function loadPhonemes(): Promise<PhonemesFile> {
  if (cache) return cache
  cache = await fetchJson<PhonemesFile>(`${BASE}phonemes.json`)
  return cache
}
