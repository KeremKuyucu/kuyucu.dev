import { NextResponse } from 'next/server';
import { getAllProjectGithubRepos } from '@/app/data/projects';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';

const RATE_LIMIT_MAX_REQUESTS = 60;
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const GITHUB_FETCH_TIMEOUT_MS = 4_000;
const MAX_REPOS_PARAM_LENGTH = 1_024;

interface GitHubRepoData {
    archived: boolean;
    pushed_at: string | null;
    stargazers_count: number;
    forks_count: number;
    language: string | null;
    private: boolean;
    open_issues_count: number;
    watchers_count: number;
    description: string | null;
}

interface RepoInfo {
    lastCommit: string;
    pushedAt: string | null;
    isArchived: boolean;
    stars: number;
    forks: number;
    language: string | null;
    isPrivate: boolean;
    openIssues: number;
    watchers: number;
    description: string | null;
}

interface FetchRepoResult {
    repo: string;
    info: RepoInfo;
    transientError: boolean;
}

// Not: next: { revalidate: 3600 } ile Next.js Data Cache kullanılıyor,
// serverless'ta in-memory Map çalışmadığı için kaldırıldı.

function getRelativeTime(
    dateString: string | null | undefined,
    lang: 'en' | 'tr' = 'en'
): string {
    const unknownLabel = lang === 'tr' ? 'Bilinmiyor' : 'Unknown';
    if (!dateString) return unknownLabel;

    const date = new Date(dateString);
    const timestamp = date.getTime();
    if (Number.isNaN(timestamp)) return unknownLabel;

    const diffMs = Math.max(0, Date.now() - timestamp);
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    if (lang === 'tr') {
        if (diffYears > 0) return `${diffYears} yıl önce`;
        if (diffMonths > 0) return `${diffMonths} ay önce`;
        if (diffWeeks > 0) return `${diffWeeks} hafta önce`;
        if (diffDays > 0) return `${diffDays} gün önce`;
        if (diffHours > 0) return `${diffHours} saat önce`;
        if (diffMinutes > 0) return `${diffMinutes} dakika önce`;
        return 'Az önce';
    }

    if (diffYears > 0) return `${diffYears} ${diffYears === 1 ? 'year' : 'years'} ago`;
    if (diffMonths > 0) return `${diffMonths} ${diffMonths === 1 ? 'month' : 'months'} ago`;
    if (diffWeeks > 0) return `${diffWeeks} ${diffWeeks === 1 ? 'week' : 'weeks'} ago`;
    if (diffDays > 0) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
    if (diffHours > 0) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    if (diffMinutes > 0) return `${diffMinutes} ${diffMinutes === 1 ? 'minute' : 'minutes'} ago`;
    return 'Just now';
}

function isSameHostHeader(headerUrl: string | null, host: string): boolean {
    if (!headerUrl) return true;
    if (!host) return false;
    try {
        return new URL(headerUrl).host.toLowerCase() === host.toLowerCase();
    } catch {
        return false;
    }
}

function makeFallbackRepoInfo(lang: 'en' | 'tr', isPrivate: boolean): RepoInfo {
    return {
        lastCommit: lang === 'tr' ? 'Bilinmiyor' : 'Unknown',
        pushedAt: null,
        isArchived: false,
        stars: 0,
        forks: 0,
        language: null,
        isPrivate,
        openIssues: 0,
        watchers: 0,
        description: null,
    };
}

async function fetchRepoInfo(
    canonicalRepo: string,
    lang: 'en' | 'tr'
): Promise<FetchRepoResult> {
    try {
        const response = await fetch(`https://api.github.com/repos/${canonicalRepo}`, {
            signal: AbortSignal.timeout(GITHUB_FETCH_TIMEOUT_MS),
            headers: {
                Accept: 'application/vnd.github.v3+json',
                'User-Agent': 'keremkk-website',
                ...(process.env.GITHUB_TOKEN && {
                    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
                }),
            },
            next: { revalidate: 3600 }, // Cache for 1 hour via Next.js Data Cache
        });

        if (response.ok) {
            const data = (await response.json()) as GitHubRepoData;
            return {
                repo: canonicalRepo,
                transientError: false,
                info: {
                    lastCommit: getRelativeTime(data.pushed_at, lang),
                    pushedAt: data.pushed_at ?? null,
                    isArchived: Boolean(data.archived),
                    stars: Number(data.stargazers_count) || 0,
                    forks: Number(data.forks_count) || 0,
                    language: data.language ?? null,
                    isPrivate: Boolean(data.private),
                    openIssues: Number(data.open_issues_count) || 0,
                    watchers: Number(data.watchers_count) || 0,
                    description: data.description ?? null,
                },
            };
        }

        // Only treat 404/403 (excluding GitHub rate-limit 403) as private/unavailable;
        // transient 429/5xx errors should not falsely label public repos as private.
        const isRateLimit403 =
            response.status === 403 &&
            response.headers.get('x-ratelimit-remaining') === '0';
        const isUnavailableOrPrivate =
            response.status === 404 || (response.status === 403 && !isRateLimit403);

        return {
            repo: canonicalRepo,
            transientError: !isUnavailableOrPrivate,
            info: makeFallbackRepoInfo(lang, isUnavailableOrPrivate),
        };
    } catch (error) {
        console.error(`Error fetching ${canonicalRepo}:`, error);
        return {
            repo: canonicalRepo,
            transientError: true,
            info: makeFallbackRepoInfo(lang, false),
        };
    }
}

export async function GET(request: Request) {
    // 1. IP rate limiting
    const clientIp = getClientIp(request);
    const rateResult = checkRateLimit(
        `github_api_${clientIp}`,
        RATE_LIMIT_MAX_REQUESTS,
        RATE_LIMIT_WINDOW_MS
    );

    const rateLimitHeaders: Record<string, string> = {
        'X-RateLimit-Limit': rateResult.limit.toString(),
        'X-RateLimit-Remaining': rateResult.remaining.toString(),
        'X-RateLimit-Reset': rateResult.resetAt.toString(),
    };

    if (!rateResult.allowed) {
        return NextResponse.json(
            { error: 'Too many requests' },
            {
                status: 429,
                headers: {
                    ...rateLimitHeaders,
                    'Retry-After': rateResult.retryAfter.toString(),
                },
            }
        );
    }

    // 2. Site dışından erişimi engelle
    const origin = request.headers.get('origin');
    const referer = request.headers.get('referer');
    const host = request.headers.get('host') || '';

    const isAllowed =
        isSameHostHeader(origin, host) && isSameHostHeader(referer, host);

    if (!isAllowed) {
        return NextResponse.json(
            { error: 'Unauthorized access' },
            { status: 403, headers: rateLimitHeaders }
        );
    }

    // 3. Parse and strictly canonicalize requested repos against allowlist
    const { searchParams } = new URL(request.url);
    const reposParam = searchParams.get('repos');
    const lang: 'en' | 'tr' = searchParams.get('lang') === 'tr' ? 'tr' : 'en';

    if (!reposParam) {
        return NextResponse.json(
            { error: 'No repos provided' },
            { status: 400, headers: rateLimitHeaders }
        );
    }

    if (reposParam.length > MAX_REPOS_PARAM_LENGTH) {
        return NextResponse.json(
            { error: 'Repos parameter too long' },
            { status: 400, headers: rateLimitHeaders }
        );
    }

    const requestedRepos = reposParam
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean);

    if (requestedRepos.length === 0) {
        return NextResponse.json(
            { error: 'No repos provided' },
            { status: 400, headers: rateLimitHeaders }
        );
    }

    // Yalnızca projeler listesinde tanımlı repolara izin ver (kanonik büyük/küçük harf ile)
    const allowedRepos = getAllProjectGithubRepos();
    const allowedMap = new Map<string, string>(
        allowedRepos.map((repo) => [repo.toLowerCase(), repo])
    );

    const unauthorizedRepos = requestedRepos.filter(
        (repo) => !allowedMap.has(repo.toLowerCase())
    );
    if (unauthorizedRepos.length > 0) {
        return NextResponse.json(
            { error: 'Unauthorized repository requested' },
            { status: 403, headers: rateLimitHeaders }
        );
    }

    const canonicalRepos = Array.from(
        new Set(
            requestedRepos
                .map((repo) => allowedMap.get(repo.toLowerCase()))
                .filter((repo): repo is string => Boolean(repo))
        )
    ).slice(0, allowedRepos.length);

    // 4. Fetch concurrently with bounded per-request timeout
    const settled = await Promise.allSettled(
        canonicalRepos.map((repo) => fetchRepoInfo(repo, lang))
    );

    const results: Record<string, RepoInfo> = {};
    let hasTransientError = false;

    for (let i = 0; i < settled.length; i += 1) {
        const outcome = settled[i];
        const fallbackRepo = canonicalRepos[i];
        if (outcome.status === 'fulfilled') {
            results[outcome.value.repo] = outcome.value.info;
            if (outcome.value.transientError) {
                hasTransientError = true;
            }
        } else {
            hasTransientError = true;
            results[fallbackRepo] = makeFallbackRepoInfo(lang, false);
        }
    }

    const cacheControl = hasTransientError
        ? 'public, s-maxage=60, stale-while-revalidate=60'
        : 'public, s-maxage=3600, stale-while-revalidate=300';

    return NextResponse.json(results, {
        status: 200,
        headers: {
            ...rateLimitHeaders,
            'Cache-Control': cacheControl,
        },
    });
}
