# Portfolio publishing

The standalone site is the contents of `dist/`. It works locally with no build process. Keep this repository independent of other customer demos.

## Add Orion to Hire Edward

Run these commands from the root of this repository in the environment that holds the existing website. The script uses Python 3.9+.

```bash
bash scripts/sync_portfolio.sh "$HOME/hireedward" --dry-run
bash scripts/sync_portfolio.sh "$HOME/hireedward"
```

The script inserts a marked article into the existing projects carousel and copies the Orion page, styles, image and demo. Repeating the command updates that article in place. It saves changed files in a new backup directory beside the portfolio. Preview the local portfolio, confirm the carousel and test the demo's return link. Only then use the existing portfolio deployment process.

The website routes are `/orion-national-bank.html` and `/orion-demo/index.html`. If the demo later moves to an independent subdomain, publish only the files under `dist/orion-demo/`, set its return link to the full portfolio case study URL and update the portfolio CTA after checking HTTPS. Do not add the Microsoft widget to the public simulation.

For rollback, restore the backed-up index and any changed Orion files. If this was the first installation, move newly introduced Orion files outside the web root before republishing. Keep unrelated portfolio changes made after the backup.

