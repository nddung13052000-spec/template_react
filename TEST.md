# Test Guide

## Setup

Cài đặt dependencies:

```bash
npm install
```

## Chạy tests

```bash
# Chạy tất cả tests
npm test

# Chạy với coverage
npm run test:coverage

# Chạy tests trong watch mode
npm test -- --watch
```

## Cấu trúc Test

File test sử dụng:

- **vitest**: Test framework
- **@vitest/browser**: Browser mode với Playwright
- **vitest-browser-react**: React renderer cho browser mode
- **@vitest/coverage-v8**: Coverage reporting

## Ví dụ Test

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "vitest-browser-react";
import { page } from "@vitest/browser/context";

describe("Component", () => {
  it("should render", async () => {
    render(<Component />);

    await page.waitForTimeout(100);

    const element = await screen.getByText("Hello");
    expect(element).toBeDefined();
  });

  it("should handle clicks", async () => {
    render(<Component />);

    const button = await screen.getByRole("button");
    await button.click();

    // Assertions...
  });
});
```

## Coverage Target

Target: **80%** coverage cho:

- Lines
- Functions
- Branches
- Statements

## Browser Mode

Tests chạy trong Chromium (Playwright) với headless mode. Điều này đảm bảo tests chạy trong môi trường browser thực.

Configuration trong `vitest.config.ts`:

```ts
test: {
  browser: {
    enabled: true,
    name: "chromium",
    provider: "playwright",
    headless: true,
  }
}
```
