import type { ArchiveWork } from '@/types/harq';
import { CODEX_DIRECTORY, type CodexDirectoryItem } from './codex';

const authors = new Map(CODEX_DIRECTORY.map(author => [author.id, author]));

/** Free-text credits can name patrons, engineers or collaborators with the same surname. */
export function getWorkAuthor(work: ArchiveWork): CodexDirectoryItem | undefined {
  return work.architectId ? authors.get(work.architectId) : undefined;
}
