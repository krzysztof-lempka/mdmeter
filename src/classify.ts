// Decides what kind of content a file holds, based on its path.

export type Category = 'markdown' | 'spec' | 'code' | 'other';

export const CATEGORIES: readonly Category[] = ['markdown', 'spec', 'code', 'other'];

const MARKDOWN_EXT = ['.md', '.mdx', '.markdown'];

// Markdown under these folders is a spec rather than plain docs.
const SPEC_DIRS = ['.specify/', 'specs/', 'openspec/'];

const CODE_EXT = [
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
  '.py', '.go', '.rs', '.java', '.kt', '.cs', '.rb', '.php', '.swift',
  '.c', '.h', '.cpp', '.hpp',
  '.css', '.scss', '.html', '.vue', '.svelte',
  '.sql', '.sh',
];

export function classifyPath(path: string): Category {
  const lower = path.toLowerCase();
  if (MARKDOWN_EXT.some((ext) => lower.endsWith(ext))) {
    const inSpecDir = SPEC_DIRS.some((dir) => lower.startsWith(dir) || lower.includes('/' + dir));
    return inSpecDir ? 'spec' : 'markdown';
  }
  if (CODE_EXT.some((ext) => lower.endsWith(ext))) return 'code';
  return 'other';
}
