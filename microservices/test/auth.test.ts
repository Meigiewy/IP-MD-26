
import { describe, expect, it } from "bun:test";
import { app } from "../src/app";

describe("week7 authentication and authorization", () => {
  it("returns 401 when no session cookie is provided", async () => {
    const response = await app.handle(
      new Request("http://localhost/api/v1/week7/demo/products"),
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: { code: "UNAUTHENTICATED" },
    });
  });

  it("allows buyer to access products", async () => {
    const response = await app.handle(
      new Request("http://localhost/api/v1/week7/demo/products", {
        headers: { Cookie: "demo_session=week7-test-buyer" },
      }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: [
        { id: "res-201", code: "ADP-USB-C-01", name: "USB-C Adapter" },
        { id: "res-202", code: "KBD-WL-02", name: "Wireless Keyboard" },
      ],
    });
  });

  it("returns 403 when buyer accesses admin audit", async () => {
    const response = await app.handle(
      new Request("http://localhost/api/v1/week7/demo/admin/audit", {
        headers: { Cookie: "demo_session=week7-test-buyer" },
      }),
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      error: { code: "FORBIDDEN" },
    });
  });

  it("allows admin to access admin audit", async () => {
    const response = await app.handle(
      new Request("http://localhost/api/v1/week7/demo/admin/audit", {
        headers: { Cookie: "demo_session=week7-test-admin" },
      }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: { allowed: true },
    });
  });
});
