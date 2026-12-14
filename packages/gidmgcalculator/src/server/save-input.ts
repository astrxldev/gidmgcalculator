import { check, type Save } from "@/cloud/save";

export const MAX_SAVE_BYTES = 8 * 1024 * 1024;

export type SaveInput = { revision: number; data: Save; manual: boolean };

export async function readSave(request: Request, userId: string): Promise<SaveInput | 400 | 409 | 413> {
  const reader = request.body?.getReader();
  if (!reader) return 400;
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if ((size += value.length) > MAX_SAVE_BYTES) {
      await reader.cancel();
      return 413;
    }
    chunks.push(new Uint8Array(value));
  }
  try {
    const input = JSON.parse(await new Blob(chunks).text());
    if (input.id !== userId || !Number.isSafeInteger(input.revision)) return 409;
    return { revision: input.revision, data: check(input.data), manual: input.manual === true };
  } catch {
    return 400;
  }
}
