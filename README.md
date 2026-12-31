# Alfirdows

The main page at https://alfirdows.github.io/ and the parts every Alfirdows site shares.

| Path | What it is |
| --- | --- |
| `index.html`, `assets/` | The main page, in 11 languages |
| `bar.js` | The "by Alfirdows" line and shared menu item each site loads |
| `account/` | One account for every site |

## The shared account

- `account/alfirdows-account.js` signs people in with Google and saves each site's progress. A site joins with `ALF.track({id, keys, empty, changed})`.
- Signed-out visitors never load the sign-in library.
- When two phones hold different progress, the person chooses which to keep.
- Signing out and deleting the account also cover the copy Fastaqim keeps in Firebase.
- Deleting takes 30 days, and can be cancelled until then.
- After changing a file in `account/` or `assets/`, raise its `?v=` number in the pages that load it.
