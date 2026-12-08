import type { AddressInfo } from "node:net";
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { ENV } from "../_core/env";
import { createTestDb } from "./testDb";

vi.mock("../_core/mail", async importOriginal => ({
  ...(await importOriginal<typeof import("../_core/mail")>()),
  sendMail: vi.fn(async () => true),
}));
vi.mock("../uploadSweep", () => ({ tidyOwnerUploads: vi.fn() }));

const { setTestDb } = await import("../db");
const { createApp } = await import("../_core/app");

const SECRET = "cron-test-secret-0123456789";
const savedSecret = ENV.cronSecret;
let closeDb: () => Promise<void>;

beforeEach(async () => {
  const test = await createTestDb();
  closeDb = () => test.client.close();
  setTestDb(test.db);
  ENV.cronSecret = SECRET;
});

afterEach(async () => {
  ENV.cronSecret = savedSecret;
  setTestDb(null);
  await closeDb();
});

afterAll(() => vi.restoreAllMocks());

/** Calls the daily plan run through the whole Express app, the way Vercel Cron does. */
async function callCron(authorization?: string) {
  const server = createApp().listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    const res = await fetch(`http://127.0.0.1:${port}/api/cron/plans`, {
      headers:
        authorization === undefined ? {} : { Authorization: authorization },
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  } finally {
    server.close();
  }
}

describe("/api/cron/plans secret", () => {
  it("refuses a call with no Authorization header", async () => {
    expect(await callCron()).toEqual({ status: 401, body: { ok: false } });
  });

  it("refuses a wrong secret", async () => {
    expect(await callCron("Bearer not-the-secret")).toEqual({
      status: 401,
      body: { ok: false },
    });
    expect(await callCron(`Bearer ${SECRET}x`)).toEqual({
      status: 401,
      body: { ok: false },
    });
  });

  it("refuses the right secret without the Bearer scheme", async () => {
    expect(await callCron(SECRET)).toEqual({
      status: 401,
      body: { ok: false },
    });
  });

  it("refuses every call when CRON_SECRET is empty", async () => {
    ENV.cronSecret = "";
    expect(await callCron()).toEqual({ status: 401, body: { ok: false } });
    expect(await callCron("Bearer ")).toEqual({
      status: 401,
      body: { ok: false },
    });
    expect(await callCron("Bearer")).toEqual({
      status: 401,
      body: { ok: false },
    });
  });

  // Node trims the trailing space of a header, so "Bearer " cannot reach the handler over HTTP. A proxy or
  // runtime that keeps it must still be refused, so this case calls the handler directly.
  it("refuses an exact 'Bearer ' header when CRON_SECRET is empty", async () => {
    ENV.cronSecret = "";
    const { registerPlanCron } = await import("./planCron");
    let handler: ((req: unknown, res: unknown) => Promise<unknown>) | undefined;
    registerPlanCron({
      get: (_path: string, h: typeof handler) => void (handler = h),
    } as never);
    const res = {
      statusCode: 200,
      body: undefined as unknown,
      set: () => res,
      status: (code: number) => ((res.statusCode = code), res),
      json: (body: unknown) => ((res.body = body), res),
    };
    await handler!({ headers: { authorization: "Bearer " } }, res);
    expect({ status: res.statusCode, body: res.body }).toEqual({
      status: 401,
      body: { ok: false },
    });
  });

  it("runs the plan job with the right secret", async () => {
    const res = await callCron(`Bearer ${SECRET}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      ok: true,
      freeTeamsEnded: 0,
      teamReminders: 0,
      proReminders: 0,
      renewalReminders: 0,
    });
  });
});
