# Isla Release: first version

1 January 2027. On this PC only. Not yet saved in git; waits for review.

## Checked

- 16 tests passed with real programs: failing tests, no start, errors for visitors, a crash, a slow answer, switching off in the middle, and a changed old version
- Six visitors at once during four changes: no error
- The demo: about 500 visits, 1 with an error, from the version that was undone
- In Edge: a wrong key, going back, a release from the page, and phone width

## Found and fixed

- If this program was ended hard, the site behind it kept running unseen
- "Back", used twice, went forward again
- With a broken record file, the program hung instead of ending

## Not checked

- Linux, and a real server on the internet
- Many visitors at once, and large uploads
