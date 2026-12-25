/** 파일 하나씩 열고 내려받기. 모든 브라우저에서 되는 길이며, 저장 창이 있는 브라우저에서는 그것을 쓴다. */
import { decodeText, type Decoded } from '../core/base/decode.ts';

export interface OpenedFile extends Decoded {
  readonly name: string;
  readonly handle?: FileSystemFileHandle;
}

interface SavePickerWindow {
  showSaveFilePicker?: (options: {
    suggestedName: string;
    types: { description: string; accept: Record<string, string[]> }[];
  }) => Promise<FileSystemFileHandle>;
}

export const readFile = async (file: File): Promise<OpenedFile> => ({
  name: file.name.normalize('NFC'),
  ...decodeText(new Uint8Array(await file.arrayBuffer())),
});

export function download(name: string, content: string, type = 'text/plain'): void {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function writeHandle(handle: FileSystemFileHandle, content: string): Promise<void> {
  const stream = await handle.createWritable();
  await stream.write(content);
  await stream.close();
}

export type SaveResult =
  | { readonly how: 'file'; readonly name: string; readonly handle: FileSystemFileHandle }
  | { readonly how: 'download'; readonly name: string }
  | { readonly how: 'cancelled' };

export async function saveXml(name: string, content: string): Promise<SaveResult> {
  const picker = (window as unknown as SavePickerWindow).showSaveFilePicker;
  if (picker) {
    try {
      const handle = await picker.call(window, {
        suggestedName: name,
        types: [{ description: 'TEI 파일', accept: { 'application/xml': ['.xml'] } }],
      });
      await writeHandle(handle, content);
      return { how: 'file', name: handle.name.normalize('NFC'), handle };
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return { how: 'cancelled' };
      // 저장 창을 쓸 수 없으면 내려받기로 이어 간다.
    }
  }
  download(name, content, 'application/xml');
  return { how: 'download', name };
}

export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = value;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const done = document.execCommand('copy');
    area.remove();
    return done;
  }
}

/** 파일 이름에 쓸 수 없는 글자와 빈칸을 뺀다. */
export const fileNameFrom = (title: string): string =>
  `${
    title
      .normalize('NFC')
      .replace(/[\\/:*?"<>|\s\p{C}〈〉《》「」『』]+/gu, '')
      .slice(0, 40) || '인코딩'
  }.xml`;
