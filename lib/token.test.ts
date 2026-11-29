// @vitest-environment jsdom

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { getToken, setToken } from "./token";

describe("GitHub personal token storage", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("saves and retrieves a token", () => {
    const token = "github_pat_test_token_123456";

    expect(setToken(token)).toBe(true);
    expect(getToken()).toBe(token);
  });

  it("removes a saved token", () => {
    setToken("github_pat_test_token_123456");

    expect(setToken(null)).toBe(true);
    expect(getToken()).toBeNull();
  });

  it("reports failure when browser storage is blocked", () => {
    const blockedStorage = {
      getItem: vi.fn(() => null),
      setItem: vi.fn(() => {
        throw new DOMException("Storage blocked", "SecurityError");
      }),
      removeItem: vi.fn(),
    } as unknown as Storage;

    vi.stubGlobal("sessionStorage", blockedStorage);

    expect(setToken("github_pat_test_token_123456")).toBe(false);
    expect(getToken()).toBeNull();

    expect(blockedStorage.setItem).toHaveBeenCalledWith(
      "ghpf:token",
      "github_pat_test_token_123456"
    );
  });
});
