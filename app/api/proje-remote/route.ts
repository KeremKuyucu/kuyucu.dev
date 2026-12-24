import { createHmac } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { validateSession } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

type RemoteState = {
  seq: number;
  slide: number;
  step: number;
  t0: number;
  updatedAt: number;
  lastPhoneAt: number;
  lastPcAt: number;
};

const FIXED_ROOM = "ana";
const ROOM_RE = /^[a-zA-Z0-9_-]{3,24}$/;
const ROOM_TTL_MS = 1000 * 60 * 60 * 6; // 6 saat
const MAX_ROOMS = 200;

const globalStore = globalThis as typeof globalThis & {
  __projeRemoteRooms?: Map<string, RemoteState>;
};

const rooms = globalStore.__projeRemoteRooms ?? new Map<string, RemoteState>();
globalStore.__projeRemoteRooms = rooms;

function cleanupRooms(now: number) {
  for (const [id, state] of rooms.entries()) {
    if (now - state.updatedAt > ROOM_TTL_MS) {
      rooms.delete(id);
    }
  }
  if (rooms.size > MAX_ROOMS) {
    const oldest = [...rooms.entries()].sort((a, b) => a[1].updatedAt - b[1].updatedAt);
    for (let i = 0; i < oldest.length - MAX_ROOMS; i++) {
      rooms.delete(oldest[i][0]);
    }
  }
}

function getSupabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (url && key && /^https:\/\/[a-z0-9.-]+\.supabase\.co$/i.test(url)) {
    return { url, key };
  }
  return null;
}

function getChannelName(room: string) {
  const secret = process.env.SUPABASE_SECRET_KEY || process.env.CRON_SECRET || "proje-remote-local";
  const sig = createHmac("sha256", secret)
    .update(`proje-remote:${room}`)
    .digest("hex")
    .slice(0, 24);
  return `proje-${sig}`;
}

function normalizeRoom(raw?: string | null) {
  const cleaned = (raw ?? "").trim();
  if (!cleaned) return FIXED_ROOM;
  return ROOM_RE.test(cleaned) ? cleaned : null;
}

function clampInt(value: unknown, min: number, max: number, fallback: number) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export async function GET(request: NextRequest) {
  const isAuthorized = await validateSession(request);
  if (!isAuthorized) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { searchParams } = new URL(request.url);
  const room = normalizeRoom(searchParams.get("room"));
  if (!room) {
    return NextResponse.json({ error: "Gecersiz oda kodu" }, { status: 400 });
  }

  if (searchParams.get("config") === "1") {
    const channel = getChannelName(room);
    const supa = getSupabasePublicConfig();
    if (supa) {
      return NextResponse.json(
        { mode: "supabase", url: supa.url, key: supa.key, room, channel },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { mode: "poll", room, channel },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const now = Date.now();
  cleanupRooms(now);

  const state = rooms.get(room) ?? null;
  return NextResponse.json(
    {
      room,
      state,
      now,
      phoneConnected: state ? now - state.lastPhoneAt < 8000 : false,
      pcConnected: state ? now - state.lastPcAt < 8000 : false,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const isAuthorized = await validateSession(request);
  if (!isAuthorized) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Gecersiz JSON" }, { status: 400 });
  }

  const room = normalizeRoom(typeof body.room === "string" ? body.room : null);
  if (!room) {
    return NextResponse.json({ error: "Gecersiz oda kodu" }, { status: 400 });
  }

  const now = Date.now();
  cleanupRooms(now);

  const role = body.role === "phone" ? "phone" : "pc";
  const type = typeof body.type === "string" ? body.type : "state";

  const prev: RemoteState = rooms.get(room) ?? {
    seq: 0,
    slide: 0,
    step: 0,
    t0: 0,
    updatedAt: now,
    lastPhoneAt: 0,
    lastPcAt: 0,
  };

  if (role === "phone") prev.lastPhoneAt = now;
  else prev.lastPcAt = now;

  if (type === "state") {
    const slide = clampInt(body.slide, 0, 20, prev.slide);
    const step = clampInt(body.step, 0, 10, prev.step);
    const t0Raw = Number(body.t0);
    const t0 = Number.isFinite(t0Raw) && t0Raw >= 0 ? Math.floor(t0Raw) : prev.t0;
    const changed = slide !== prev.slide || step !== prev.step || t0 !== prev.t0;
    prev.slide = slide;
    prev.step = step;
    prev.t0 = t0;
    if (changed) prev.seq += 1;
  }

  prev.updatedAt = now;
  rooms.set(room, prev);

  return NextResponse.json(
    {
      room,
      state: prev,
      now,
      phoneConnected: now - prev.lastPhoneAt < 8000,
      pcConnected: now - prev.lastPcAt < 8000,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
