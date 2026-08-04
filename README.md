# stardust-wishlist ✨

A shareable wishlist with a starry night background. Add things you want, share the link, and whoever's gifting can claim an item without you seeing who claimed what. No spoiled surprises.

![status](https://img.shields.io/badge/status-active-brightgreen) ![license](https://img.shields.io/badge/license-MIT-blue)

## How the "no spoilers" part works, honestly

There's a toggle at the top: "this is my wishlist." Click it and claim info disappears from the view entirely, so if you're the one whose birthday it is, you just see your plain list. Anyone gifting sees who's claimed what so nobody doubles up.

I want to be upfront about the limitation here: this is a front-end project with no real backend by default, so the claim data technically lives in the same place as everything else. It's hidden from the owner's view, not cryptographically locked away. For a family gift exchange among people who aren't trying to peek, that's genuinely enough. If you want it locked down properly for a bigger group, see the "sharing across devices" section below, since a real backend gives you an actual place to enforce that.

## How it works, in plain English

- Load the wish list from `localStorage` (or three sample wishes if nothing's saved yet) and draw each one as a card in a starry layout
- Clicking "claim" on a wish marks it claimed and remembers who by, if a name was given
- Toggling "this is my wishlist" hides all claim info from the current view, so the owner only ever sees a plain list, not who's taken what
- Adding a wish just pushes a new entry onto the saved list and re-renders the grid
- The starfield in the background is a bunch of small dots given random positions and a slow twinkle animation once, on load

## Running it

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

It starts with three sample wishes so you can see the layout. Add your own with the "add a wish" button: a name, an optional link and image, a price, and how much you want it (which shows as one to three stars).

## Sharing it with people

As shipped, this saves everything to `localStorage`, which means it only works within one browser on one device. That's fine for testing it out, but the whole point of a wishlist is sharing it, so here's how to make it actually multi-device:

### Option A: quick and free with a JSON store

Services like [jsonbin.io](https://jsonbin.io) or similar give you a free hosted JSON endpoint you can read and write to from the browser. Once you've created a bin:

1. Open `store.js`
2. Set `REMOTE_ENDPOINT` to your bin's URL
3. Deploy the site anywhere static (GitHub Pages works great) and share the link

Now every visitor reads and writes the same shared list.

### Option B: a small backend of your own

If you're comfortable with a tiny serverless function (see the `vinyl-now-playing` project in my other repos for the exact pattern), you can point `REMOTE_ENDPOINT` at your own API instead, and get full control over how claims are stored and whether the owner's version ever includes claim data at all.

## Customizing

- Priority labels ("would be nice" / "really want this" / "dream gift") are in the `<select>` in `index.html` and the `PRIORITY_STARS` map in `script.js`
- Colors and the starfield density live in `style.css` and the `resize()` function in `script.js`
- Reduced motion is respected, the starfield simply doesn't animate if the visitor's OS asks for less motion

## License

MIT. Make a wish, then make it real.
