// Parses unified diff text (as produced by `git diff`) into per-file line counts.

export interface FileDiff {
  /** Path after the change; for deleted files, the path before it. */
  path: string;
  added: number;
  removed: number;
  binary: boolean;
}

const HUNK_HEADER = /^@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@/;

export function parseDiff(text: string): FileDiff[] {
  const files: FileDiff[] = [];
  let current: FileDiff | undefined;
  let oldLeft = 0;
  let newLeft = 0;

  for (const line of text.split(/\r?\n/)) {
    if (oldLeft > 0 || newLeft > 0) {
      // Inside a hunk: the header told us how many lines to expect.
      if (line.startsWith('+')) {
        current!.added++;
        newLeft--;
      } else if (line.startsWith('-')) {
        current!.removed++;
        oldLeft--;
      } else if (line.startsWith('\\')) {
        // "\ No newline at end of file"
      } else {
        oldLeft--;
        newLeft--;
      }
      continue;
    }

    if (line.startsWith('diff --git ')) {
      current = { path: pathFromGitHeader(line), added: 0, removed: 0, binary: false };
      files.push(current);
    } else if (!current) {
      continue;
    } else if (line.startsWith('+++ ')) {
      const target = stripPrefix(line.slice(4));
      if (target !== '/dev/null') current.path = target;
    } else if (line.startsWith('rename to ')) {
      current.path = line.slice('rename to '.length);
    } else if (line.startsWith('Binary files ')) {
      current.binary = true;
    } else {
      const hunk = HUNK_HEADER.exec(line);
      if (hunk) {
        oldLeft = hunk[1] === undefined ? 1 : Number(hunk[1]);
        newLeft = hunk[2] === undefined ? 1 : Number(hunk[2]);
      }
    }
  }

  return files;
}

function pathFromGitHeader(line: string): string {
  // diff --git a/path b/path
  const rest = line.slice('diff --git '.length);
  const idx = rest.lastIndexOf(' b/');
  return idx === -1 ? rest : rest.slice(idx + 3);
}

function stripPrefix(path: string): string {
  const clean = path.split('\t')[0];
  return clean.startsWith('a/') || clean.startsWith('b/') ? clean.slice(2) : clean;
}
