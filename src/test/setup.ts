import { afterEach } from "vitest";

// Cleanup được tự động xử lý bởi vitest-browser-react

afterEach(() => {
  // Cleanup nếu cần
});

// Mock window.confirm
if (typeof window !== "undefined") {
  window.confirm = () => true;
  window.alert = () => {};
}
