import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const ISU = '507503';
const ROOT = '/data';

async function analyze(dir) {
  let files = 0;
  let directories = 0;
  let size = 0;

  const entries = await readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);

    if (entry.isDirectory()) {
      directories++;
      const sub = await analyze(fullPath);
      files += sub.files;
      directories += sub.directories;
      size += sub.size;
    } else if (entry.isFile()) {
      const info = await stat(fullPath);
      files++;
      size += info.size;
    }
    // символические ссылки и прочее игнорируем
  }

  return { files, directories, size };
}

const { files, directories, size } = await analyze(ROOT);
process.stdout.write(`${ISU}-${files}-${directories}-${size}\n`);