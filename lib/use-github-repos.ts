"use client";

import { useEffect, useState } from "react";
import { getAllProjectGithubRepos } from "@/app/data/projects";
import type { Language } from "@/app/data/translations";

export interface GithubRepoMeta {
  lastCommit: string;
  pushedAt: string | null;
  isArchived: boolean;
  stars: number;
  forks: number;
  language: string | null;
  isPrivate: boolean;
  watchers: number;
}

export type GithubRepoMap = Record<string, GithubRepoMeta>;

const requests = new Map<Language, Promise<GithubRepoMap>>();

/** One request per language, shared by every component on the page. */
function loadGithubRepos(lang: Language): Promise<GithubRepoMap> {
  const pending = requests.get(lang);
  if (pending) return pending;

  const request = fetch(
    `/api/github?repos=${getAllProjectGithubRepos().join(",")}&lang=${lang}`
  )
    .then((res) => {
      if (!res.ok) throw new Error(`GitHub metadata: ${res.status}`);
      return res.json() as Promise<GithubRepoMap>;
    })
    .catch(() => {
      // Let the next mount retry; callers keep their static content.
      requests.delete(lang);
      return {};
    });

  requests.set(lang, request);
  return request;
}

export function useGithubRepos(lang: Language): GithubRepoMap {
  const [repos, setRepos] = useState<GithubRepoMap>({});

  useEffect(() => {
    let active = true;
    loadGithubRepos(lang).then((data) => {
      if (active) setRepos(data);
    });
    return () => {
      active = false;
    };
  }, [lang]);

  return repos;
}

export const extractRepoName = (githubLink: string): string | null => {
  const match = githubLink.match(/github\.com\/([^/]+\/[^/]+)/);
  return match ? match[1] : null;
};
