# Isla Release

Puts a new version of a website live without a pause, and goes back by itself when the new version is bad.

This is a demo project by IslaTech. The shop in the demo is invented.

## What it does

1. Copies the new version to its own folder
2. Runs its tests. If they fail, it stops here
3. Starts the new version beside the live one, and asks its health page
4. Sends visitors to the new version
5. Watches it. If visitors get errors, or it stops, the old version is live again at once
6. Lets the old version finish its last answers, then stops it

You can also go back by hand, to any version that was live before and is still kept.

## Try it

Needs Node.js 22 or newer. Nothing has to be installed.

```
npm run demo
```

A small shop gets six versions while a visitor keeps asking for pages. Three versions are bad: wrong sums, no database, and a crash after some visits. The first two never reach the visitor. The third does, and is undone.

## Use it

Make a file `release.json`:

```json
{
  "name": "My shop",
  "source": "../my-shop",
  "data": "data",
  "test": ["node", "--test"],
  "start": ["node", "server.js"],
  "health": "/health",
  "watchSeconds": 30,
  "env": { "SHOP_NAME": "Mosi" }
}
```

Your program must listen on the port in `PORT`. Then:

```
npm start
node main.mjs deploy "New prices"
node main.mjs back
node main.mjs list
```

The site is on port 8250. The page with all versions is on port 8251, for this computer only. It needs the key from `data/key.txt`. All other settings are at the top of `app/releases.js`.

## Good to know

- **It can't undo changes to a database.** Make a new version so that the old one still works with the same data.
- Between a fault and going back, some visitors see an error. By default it takes three errors, and more than 1 in 20 visits.
- While a new version is tried, both run. The computer needs memory for two.
- It runs on one computer. If that computer stops, the site stops.
- It has no `https` and no live connections (WebSocket). Put a web server such as Caddy in front for `https`.
- `.env` files are not copied. Give settings in `env`, and keep `release.json` out of git.
- Packages are not installed for you. Install them in the source folder first.

## Tests

```
npm test
```
