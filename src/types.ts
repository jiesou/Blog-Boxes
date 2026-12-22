export interface Post {
  frontmatter: Frontmatter;
  Content: new (...args: any[]) => any;
  rawContent: () => string;
  compiledContent: () => Promise<string>;
  repo?: Repo | null;
}

export interface Frontmatter {
  title?: string;
  url?: string;
  repo?: string;
  status?: Status;
  date?: Date;
  abbrlink?: string;
  index_img?: string;
  betteruptime?: string;
  bilibili?: string;
  secret?: boolean;
}

export type Status = "active" | "running" | "done" | "archived";

export interface RepoInfo {
  owner: string;
  name: string;
}

export interface Repo {
  stars: number;
  forks: number;
  license: string | null;
  defaultBranch: string;
  languages: LanguageEntry[];
}

export interface LanguageEntry {
  name: string;
  bytes: number;
  color: string;
  pct?: number;
}

export interface Contribution {
  repo: string;
  owner: string;
  avatarUrl: string;
  createdAt: string;
  url: string;
  number: number;
  kinds: ContributionKind[];
}

export type ContributionKind = "pr" | "issue" | "review";
