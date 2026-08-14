import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { PlexClient } from "../plex/client.js";

vi.mock("axios", () => ({ default: vi.fn() }));

describe("PlexClient cloud requests", () => {
  const request = vi.mocked(axios);

  beforeEach(() => {
    request.mockReset();
    request.mockResolvedValue({ data: { ok: true } });
  });

  it("routes Discover requests to the Plex cloud with account authentication", async () => {
    const client = new PlexClient({
      baseUrl: "http://plex.local:32400/",
      token: "secret-token",
      clientIdentifier: "plex-mcp-test",
    });

    await client.makeCloudRequest(
      "discover",
      "/actions/addToWatchlist",
      { ratingKey: "abc123" },
      "PUT"
    );

    expect(request).toHaveBeenCalledWith(
      "https://discover.provider.plex.tv/actions/addToWatchlist",
      expect.objectContaining({
        method: "PUT",
        params: { ratingKey: "abc123" },
        headers: expect.objectContaining({
          "X-Plex-Token": "secret-token",
          "X-Plex-Client-Identifier": "plex-mcp-test",
        }),
      })
    );
  });

  it("marks local media unwatched through the PMS unscrobble endpoint", async () => {
    const client = new PlexClient({ baseUrl: "http://plex.local:32400", token: "secret-token" });

    await client.markAsUnwatched("42");

    expect(request).toHaveBeenCalledWith(
      "http://plex.local:32400/:/unscrobble",
      expect.objectContaining({
        method: "GET",
        params: { key: "42", identifier: "com.plexapp.plugins.library" },
      })
    );
  });

  it("rates local media through the PMS rate endpoint", async () => {
    const client = new PlexClient({ baseUrl: "http://plex.local:32400", token: "secret-token" });

    await client.rateMedia("42", 8.5);

    expect(request).toHaveBeenCalledWith(
      "http://plex.local:32400/:/rate",
      expect.objectContaining({
        method: "PUT",
        params: { key: "42", identifier: "com.plexapp.plugins.library", rating: 8.5 },
      })
    );
  });
});
