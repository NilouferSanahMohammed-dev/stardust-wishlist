/**
 * store.js
 * --------
 * A tiny storage abstraction so the wishlist can start in "solo demo"
 * mode (everything saved to localStorage, visible only in your own
 * browser) and later be swapped for a real shared backend so friends
 * and family on other devices can see and claim items too.
 *
 * Swap REMOTE_ENDPOINT below to point at your own backend and the
 * rest of the app keeps working unchanged, since it only ever calls
 * Store.load() and Store.save().
 */

const LOCAL_KEY = "stardust-wishlist-v1";

// Set this to a real endpoint (see README) to share the list across
// devices. Leave blank to keep everything local to this browser.
const REMOTE_ENDPOINT = "";

const Store = {
  async load() {
    if (REMOTE_ENDPOINT) {
      try {
        const res = await fetch(REMOTE_ENDPOINT);
        if (!res.ok) throw new Error(`status ${res.status}`);
        return await res.json();
      } catch (err) {
        console.error("stardust-wishlist: failed to load remote list, falling back to local", err);
      }
    }
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async save(data) {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(data));

    if (REMOTE_ENDPOINT) {
      try {
        await fetch(REMOTE_ENDPOINT, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
      } catch (err) {
        console.error("stardust-wishlist: failed to sync to remote store", err);
      }
    }
  },
};
