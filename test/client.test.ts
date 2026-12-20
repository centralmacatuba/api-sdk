import { describe, expect, it, vi } from "vitest";
import {
  CentralMacatuba,
  CentralMacatubaError,
  CentralMacatubaSDK,
  PUBLIC_ENDPOINTS,
} from "../src/index.js";

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

describe("CentralMacatuba", () => {
  it("exposes the gateway health check", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      json({ status: "ok", service: "Central Macatuba - API Pública", env: "test" }),
    );
    const api = new CentralMacatubaSDK({ fetch: fetcher });

    await expect(api.health.verificar()).resolves.toMatchObject({ status: "ok" });
    expect(fetcher.mock.calls[0][0]).toBe(
      "https://publica.api.centralmacatuba.qzz.io/",
    );
  });

  it("accepts per-call options first for endpoints without query parameters", async () => {
    const fetcher = vi.fn().mockResolvedValue(json({ status: "ok" }));
    const api = new CentralMacatubaSDK({ fetch: fetcher });

    await api.health.verificar({ timeoutMs: 1_000, headers: { "X-Request": "one" } });

    expect(String(fetcher.mock.calls[0][0])).toBe(
      "https://publica.api.centralmacatuba.qzz.io/",
    );
    const init = fetcher.mock.calls[0][1] as RequestInit;
    expect(new Headers(init.headers).get("x-request")).toBe("one");
  });

  it("keeps the exported public endpoint allowlist immutable", () => {
    expect(Object.isFrozen(PUBLIC_ENDPOINTS)).toBe(true);
    expect(Reflect.set(PUBLIC_ENDPOINTS, "0", "/")).toBe(false);
    expect(PUBLIC_ENDPOINTS[0]).toBe("/");
  });

  it("uses the official public API origin by default", () => {
    const client = new CentralMacatuba({ fetch: vi.fn() });
    expect(client.baseUrl).toBe("https://publica.api.centralmacatuba.qzz.io");
  });

  it("serializes scalar, repeated, false and zero query values", async () => {
    const fetcher = vi.fn().mockResolvedValue(json({ total: 1 }));
    const client = new CentralMacatuba({ fetch: fetcher });

    await client.request("/api/tempo/verificar", {
      source: "estacao local",
      start: "2026-11-01 00:00:00",
      end: null,
      enabled: false,
      page: 0,
      tags: ["a", "b", null],
    } as never);

    const url = new URL(String(fetcher.mock.calls[0][0]));
    expect(url.searchParams.get("source")).toBe("estacao local");
    expect(url.searchParams.getAll("tags")).toEqual(["a", "b"]);
    expect(url.searchParams.get("enabled")).toBe("false");
    expect(url.searchParams.get("page")).toBe("0");
    expect(url.searchParams.has("end")).toBe(false);
  });

  it("exposes successful response headers without changing request's data-only return", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: [1, 2] }), {
        status: 200,
        headers: {
          "content-type": "application/json; charset=utf-8",
          "X-Page": "2",
          "X-Per-Page": "5",
          "X-Total-Count": "12",
          "X-Total-Pages": "3",
          "X-Has-Next-Page": "true",
          "X-Has-Previous-Page": "true",
        },
      }),
    );
    const client = new CentralMacatuba({ fetch: fetcher });
    const response = await client.requestWithMetadata("/api/jornal/verificar", {
      page: 2,
      limit: 5,
    });

    expect(response.data).toEqual({ data: [1, 2] });
    expect(response.status).toBe(200);
    expect(response.url).toBe(
      "https://publica.api.centralmacatuba.qzz.io/api/jornal/verificar?page=2&limit=5",
    );
    expect(response.headers.get("x-page")).toBe("2");
    expect(response.headers.get("x-per-page")).toBe("5");
    expect(response.headers.get("x-total-count")).toBe("12");
    expect(response.headers.get("x-total-pages")).toBe("3");
    expect(response.headers.get("x-has-next-page")).toBe("true");
    expect(response.headers.get("x-has-previous-page")).toBe("true");
  });

  it("rejects paths outside the public allowlist", async () => {
    const fetcher = vi.fn();
    const client = new CentralMacatuba({ fetch: fetcher });

    await expect(
      client.request("/api/admin/users" as never),
    ).rejects.toBeInstanceOf(CentralMacatubaError);
    await expect(
      client.request("/api/tempo/../admin" as never),
    ).rejects.toBeInstanceOf(CentralMacatubaError);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("returns binary responses as Blob", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(new Uint8Array([1, 2, 3]), {
        headers: { "content-type": "application/pdf" },
      }),
    );
    const client = new CentralMacatuba({ fetch: fetcher });
    const result = await client.request("/api/calendario/gerar", {
      formato: "pdf",
    });

    expect(result).toBeInstanceOf(Blob);
    expect((result as Blob).type).toBe("application/pdf");
  });

  it("supports retorno=url for calendar generation as JSON", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          ano: 2026,
          formato: "png",
          url: "https://centralmacatuba.qzz.io/ARQUIVOS/IMAGENS/CALENDARIO/2026.png",
        }),
        { headers: { "content-type": "application/json" } },
      ),
    );
    const client = new CentralMacatuba({ fetch: fetcher });
    const result = await client.request("/api/calendario/gerar", {
      ano: 2026,
      formato: "png",
      retorno: "url",
    });

    expect(result).toMatchObject({ ano: 2026, formato: "png" });
    const requestedUrl = String(fetcher.mock.calls[0]?.[0]);
    expect(requestedUrl).toContain("retorno=url");
  });

  it("rejects undocumented binary formats from calendar generation", async () => {
    const client = new CentralMacatuba({
      fetch: vi.fn().mockResolvedValue(
        new Response("unexpected", { headers: { "content-type": "text/plain" } }),
      ),
    });

    await expect(
      client.request("/api/calendario/gerar", { formato: "pdf" }),
    ).rejects.toMatchObject({
      name: "CentralMacatubaError",
      message: "A API retornou um formato binário não declarado pelo endpoint de calendário.",
    });
  });

  it.each([204, 205])("rejects an empty HTTP %i response for a JSON endpoint", async (status) => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status }));
    const client = new CentralMacatuba({ fetch: fetcher });

    await expect(
      client.request("/api/avisos/verificar"),
    ).rejects.toMatchObject({
      name: "CentralMacatubaError",
      status,
      message: "A API retornou uma resposta vazia incompatível com o contrato do endpoint.",
    });
  });

  it("rejects binary content from endpoints that declare JSON responses", async () => {
    const client = new CentralMacatuba({
      fetch: vi.fn().mockResolvedValue(
        new Response("not-json", { headers: { "content-type": "text/plain" } }),
      ),
    });

    await expect(client.request("/api/avisos/verificar")).rejects.toMatchObject({
      name: "CentralMacatubaError",
      message: "A API retornou um conteúdo binário em um endpoint que declara resposta JSON.",
    });
  });

  it("preserves HTTP status and structured API error messages", async () => {
    const client = new CentralMacatuba({
      fetch: vi.fn().mockResolvedValue(
        json({ erro: { mensagem: "Indisponível" } }, 503),
      ),
    });

    await expect(client.request("/api/avisos/verificar")).rejects.toMatchObject({
      name: "CentralMacatubaError",
      message: "Indisponível",
      status: 503,
    });
  });

  it("classifies an HTTP error before rejecting its malformed JSON body", async () => {
    const client = new CentralMacatuba({
      fetch: vi.fn().mockResolvedValue(
        new Response("{invalid", {
          status: 502,
          headers: { "content-type": "application/json" },
        }),
      ),
    });

    await expect(client.request("/api/avisos/verificar")).rejects.toMatchObject({
      name: "CentralMacatubaError",
      status: 502,
      message: "A API respondeu com HTTP 502.",
      response: "{invalid",
    });
  });

  it("preserves HTTP metadata when reading a received response body fails", async () => {
    const response = new Response("{}", {
      status: 200,
      headers: {
        "content-type": "application/json",
        "x-response-context": "preserved",
      },
    });
    vi.spyOn(response, "text").mockRejectedValue(new Error("stream failed"));
    const client = new CentralMacatuba({
      fetch: vi.fn().mockResolvedValue(response),
    });

    await expect(client.request("/api/avisos/verificar")).rejects.toMatchObject({
      name: "CentralMacatubaError",
      status: 200,
      url: "https://publica.api.centralmacatuba.qzz.io/api/avisos/verificar",
      headers: expect.any(Headers),
      message: "A resposta HTTP foi recebida, mas não foi possível ler seu corpo.",
      cause: expect.any(Error),
    });
  });

  it("merges default and per-request headers and uses configured credentials", async () => {
    const fetcher = vi.fn().mockResolvedValue(json({ success: true }));
    const client = new CentralMacatuba({
      fetch: fetcher,
      headers: { "X-Client": "sdk", "X-Shared": "default" },
      credentials: "include",
    });

    await client.request("/api/avisos/verificar", {
      headers: { "X-Request": "one", "X-Shared": "override" },
    });

    const init = fetcher.mock.calls[0][1] as RequestInit;
    const headers = new Headers(init.headers);
    expect(headers.get("x-client")).toBe("sdk");
    expect(headers.get("x-request")).toBe("one");
    expect(headers.get("x-shared")).toBe("override");
    expect(init.credentials).toBe("include");
  });

  it("allows credentials to be overridden for an individual request", async () => {
    const fetcher = vi.fn().mockResolvedValue(json({ success: true }));
    const client = new CentralMacatuba({ fetch: fetcher });

    await client.request("/api/sos/listar_alertas", undefined, {
      credentials: "include",
    });

    expect((fetcher.mock.calls[0][1] as RequestInit).credentials).toBe("include");
  });

  it("rejects invalid base URLs and timeout values", () => {
    expect(
      () => new CentralMacatuba({ baseUrl: "javascript:alert(1)", fetch: vi.fn() }),
    ).toThrow(CentralMacatubaError);
    expect(
      () => new CentralMacatuba({ baseUrl: "https://user:pass@example.com", fetch: vi.fn() }),
    ).toThrow(CentralMacatubaError);

    for (const baseUrl of ["https://example.com?", "https://example.com#"]) {
      expect(
        () => new CentralMacatuba({ baseUrl, fetch: vi.fn() }),
      ).toThrow(CentralMacatubaError);
    }

    for (const timeoutMs of [-1, Number.NaN, Number.POSITIVE_INFINITY, 2_147_483_648]) {
      expect(
        () => new CentralMacatuba({ timeoutMs, fetch: vi.fn() }),
      ).toThrow(CentralMacatubaError);
    }

    expect(
      () => new CentralMacatuba({ timeoutMs: 2_147_483_647, fetch: vi.fn() }),
    ).not.toThrow();
  });

  it("rejects per-request timeouts above the setTimeout limit with URL context", async () => {
    const client = new CentralMacatuba({ fetch: vi.fn() });

    await expect(
      client.request("/api/avisos/verificar", undefined, { timeoutMs: 2_147_483_648 }),
    ).rejects.toMatchObject({
      name: "CentralMacatubaError",
      url: "https://publica.api.centralmacatuba.qzz.io/api/avisos/verificar",
    });
  });

  it("reports timeout separately from a regular network error", async () => {
    const fetcher = vi.fn((_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener(
          "abort",
          () => reject(new DOMException("Aborted", "AbortError")),
          { once: true },
        );
      }),
    );
    const client = new CentralMacatuba({ fetch: fetcher, timeoutMs: 5 });

    await expect(client.request("/api/avisos/verificar")).rejects.toMatchObject({
      name: "CentralMacatubaError",
      message: "A requisição excedeu 5 ms.",
    });
  });

  it("reports caller cancellation separately", async () => {
    const controller = new AbortController();
    controller.abort();
    const fetcher = vi.fn((_input: RequestInfo | URL, init?: RequestInit) =>
      init?.signal?.aborted
        ? Promise.reject(new DOMException("Aborted", "AbortError"))
        : Promise.resolve(json({ success: true })),
    );
    const client = new CentralMacatuba({ fetch: fetcher });

    await expect(
      client.request("/api/avisos/verificar", undefined, {
        signal: controller.signal,
      }),
    ).rejects.toMatchObject({
      name: "CentralMacatubaError",
      message: "A requisição foi cancelada.",
    });
  });
});
