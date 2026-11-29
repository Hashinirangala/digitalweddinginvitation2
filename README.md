# Wedding invitations

One repository, one Vercel project, one URL path per invitation. Each invitation has its own HTML, CSS, and images. Pushing `main` deploys every invitation that is still in the repo.

| Invitation | Path | Live URL |
|---|---|---|
| Original invitation | repository root | https://digitalweddinginvitationnew.vercel.app |
| Hasika and Pamal | `HasikaAndPamal/` | https://digitalweddinginvitationnew.vercel.app/HasikaAndPamal |

The folder name is the URL path. `HasikaAndPamal` is served at `/HasikaAndPamal`.

GitHub repository: `Hashinirangala/digitalweddinginvitation2`  
Vercel project: `digitalweddinginvitationnew`

## Run locally

From this folder:

```powershell
cd D:\ReposP\digitalweddinginvitation2
npx serve .
```

- Original invitation: http://localhost:3000
- Hasika and Pamal: http://localhost:3000/HasikaAndPamal

## Publish a change

Vercel deploys the GitHub repository, not unsaved files on your computer.

```powershell
cd D:\ReposP\digitalweddinginvitation2
git add .
git commit -m "Describe the change"
git push origin main
```

Open the Vercel project and wait until the new production deployment is **Ready**.

## Add another invitation

Copy an existing invitation and give the copy the name you want in the URL. Use letters and numbers only, with no spaces.

```powershell
cd D:\ReposP\digitalweddinginvitation2
Copy-Item -Recurse -Force .\HasikaAndPamal .\CoupleName
```

Then edit `CoupleName\index.html`:

- couple names and date
- venue name
- the Google Maps link and the map `iframe` address
- FAQ text and phone numbers

If this couple needs their own RSVP sheet, replace the Google Script URL in `CoupleName\script.js`.

Change colors in `CoupleName\styles.css`. Leave the other invitation folders alone.

Publish it:

```powershell
git add CoupleName
git commit -m "Add the Couple Name invitation"
git push origin main
```

The new invitation is then at:

`https://digitalweddinginvitationnew.vercel.app/CoupleName`

## Stop one invitation

Removing the folder and pushing takes only that URL offline. The other invitations stay up.

```powershell
cd D:\ReposP\digitalweddinginvitation2
Remove-Item -Recurse -Force .\HasikaAndPamal
git add -A
git commit -m "Remove the Hasika and Pamal invitation"
git push origin main
```

After that deployment is **Ready**, `/HasikaAndPamal` no longer loads. The original invitation at the site root still does.

## Stop the whole site

Disconnect GitHub first, so a later push does not put the site back online.

1. Open the Vercel project `digitalweddinginvitationnew`.
2. Go to **Settings**, then **Git**.
3. Disconnect `Hashinirangala/digitalweddinginvitation2`.

The last deployment stays public until you delete the project:

1. Go to **Settings**, then **Advanced**.
2. Choose **Delete Project**.

That removes `https://digitalweddinginvitationnew.vercel.app` and every invitation on it. Deleting the GitHub repository is separate and does not, by itself, take down the live site.
