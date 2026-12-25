/** 프로젝트 폴더 열기(File System Access API가 있는 브라우저). 없어도 모든 일이 파일 하나씩으로 된다. */
import { readFile, writeHandle, type OpenedFile } from './files.ts';

export const FOLDERS = {
  base: '01_기준텍스트',
  annotations: '02_주석',
  encoding: '03_인코딩',
  rules: '04_규칙서',
  data: '05_데이터',
} as const;

export interface FolderFile {
  readonly folder: string;
  readonly name: string;
  readonly handle: FileSystemFileHandle;
}
export interface ProjectFolder {
  readonly name: string;
  readonly handle: FileSystemDirectoryHandle;
  readonly files: readonly FolderFile[];
}

interface DirectoryPickerWindow {
  showDirectoryPicker?: (options: { mode: 'readwrite' }) => Promise<FileSystemDirectoryHandle>;
}
type Entries = FileSystemDirectoryHandle & {
  values(): AsyncIterable<FileSystemDirectoryHandle | FileSystemFileHandle>;
};

export const canOpenFolder = (): boolean =>
  typeof (window as unknown as DirectoryPickerWindow).showDirectoryPicker === 'function';

export async function pickFolder(): Promise<ProjectFolder | null> {
  const picker = (window as unknown as DirectoryPickerWindow).showDirectoryPicker;
  if (!picker) return null;
  try {
    return await scanFolder(await picker.call(window, { mode: 'readwrite' }));
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return null;
    throw error;
  }
}

/** 이 앱이 읽는 폴더만 한 겹 들여다본다. */
export async function scanFolder(handle: FileSystemDirectoryHandle): Promise<ProjectFolder> {
  const files: FolderFile[] = [];
  for await (const entry of (handle as Entries).values()) {
    // 맥은 한글 이름을 풀어서(NFD) 적기도 하므로 맞추어 견준다.
    const folder = entry.name.normalize('NFC');
    if (entry.kind !== 'directory' || !Object.values<string>(FOLDERS).includes(folder)) continue;
    for await (const file of (entry as Entries).values()) {
      if (file.kind === 'file' && !file.name.startsWith('.')) {
        files.push({
          folder,
          name: file.name.normalize('NFC'),
          handle: file as FileSystemFileHandle,
        });
      }
    }
  }
  files.sort((a, b) => (a.name < b.name ? -1 : 1));
  return { name: handle.name.normalize('NFC'), handle, files };
}

export const readFolderFile = async (file: FolderFile): Promise<OpenedFile> => ({
  ...(await readFile(await file.handle.getFile())),
  handle: file.handle,
});

/** 프로젝트 안의 폴더에 새 파일을 만든다. 폴더가 없으면 함께 만든다. 같은 이름이 있으면 null(덮어쓰지 않는다). */
export async function createInFolder(
  folder: ProjectFolder,
  where: (typeof FOLDERS)[keyof typeof FOLDERS],
  name: string,
  content: string,
): Promise<FileSystemFileHandle | null> {
  const now = await scanFolder(folder.handle);
  if (now.files.some((f) => f.folder === where && f.name === name)) return null;
  return writeInside(folder, where, name, content);
}

async function writeInside(
  folder: ProjectFolder,
  where: string,
  name: string,
  content: string,
): Promise<FileSystemFileHandle> {
  let directory: FileSystemDirectoryHandle | undefined;
  for await (const entry of (folder.handle as Entries).values()) {
    if (entry.kind === 'directory' && entry.name.normalize('NFC') === where) {
      directory = entry as FileSystemDirectoryHandle;
    }
  }
  directory ??= await folder.handle.getDirectoryHandle(where, { create: true });
  const handle = await directory.getFileHandle(name, { create: true });
  await writeHandle(handle, content);
  return handle;
}

/** 05_데이터의 파일은 언제든 다시 꺼내는 것이므로 새로 쓴다. 다른 폴더의 파일은 이 길로 쓰지 않는다. */
export async function writeData(
  folder: ProjectFolder,
  name: string,
  content: string,
): Promise<void> {
  const now = await scanFolder(folder.handle);
  const known = now.files.find((f) => f.folder === FOLDERS.data && f.name === name);
  if (known) await writeHandle(known.handle, content);
  else await writeInside(folder, FOLDERS.data, name, content);
}
export async function readData(folder: ProjectFolder, name: string): Promise<string | undefined> {
  const now = await scanFolder(folder.handle);
  const known = now.files.find((f) => f.folder === FOLDERS.data && f.name === name);
  return known && (await readFolderFile(known)).text;
}
