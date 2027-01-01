# Portfolio publishing

The standalone site is the contents of `dist/`. It works locally with no build process. Keep this repository independent of other customer demos.

## Add Orion to Hire Edward

Run these commands from the root of this repository in the environment that holds the existing website. The script uses Python 3.9+.

```bash
bash scripts/sync_portfolio.sh "$HOME/hireedward" --dry-run
bash scripts/sync_portfolio.sh "$HOME/hireedward"
```

The script inserts a marked article into the existing projects carousel and copies the Orion page, styles, image and demo. Repeating the command updates that article in place. It saves changed files in a new backup directory beside the portfolio. Preview the local portfolio, confirm the carousel and test the demo's return link. Only then use the existing portfolio deployment process.

The website routes are `/orion-national-bank.html` and `/orion-demo/index.html`. If the demo later moves to an independent subdomain, keep the shared styles and navigation script under `/orion-assets/`, set the demo’s case study and section links to the full portfolio URLs and update the portfolio CTA after checking HTTPS. Do not add the Microsoft widget to the public simulation.

For rollback, restore the backed-up index and any changed Orion files. If this was the first installation, move newly introduced Orion files outside the web root before republishing. Keep unrelated portfolio changes made after the backup.


## Publish only Orion to the existing AWS portfolio

The script reads the synced files from `~/hireedward`. Check that the local homepage includes your latest unrelated changes because the last upload replaces the live homepage. Run preview first.

```bash
bash scripts/publish_orion.sh --preview
bash scripts/publish_orion.sh --publish "$DISTRIBUTION_ID" "$PROFILE_NAME"
```

Supply your portfolio CloudFront distribution ID and an authorized AWS CLI profile. Omit the final argument for the current CLI identity. The script requires an existing AWS CLI configuration. It validates the local set, uploads assets before pages and stops on the first error. It never deletes objects. A failed upload may leave a partial update. After correcting access, repeat the scoped upload. After invalidation finishes, verify the homepage, the Orion case study and the demo's return link.

If the current identity is the intended publisher and AWS reports missing write permission, `bash scripts/publish_orion.sh --policy` prints a proposed identity policy for review by an AWS administrator. It grants only object writes to the nine fixed keys. Existing CloudFront invalidation access is separate. This command makes no AWS calls and does not modify access. Keep distribution IDs and credentials out of Git.

## Update both portfolio headers

After syncing the files above, run `bash scripts/publish_orion.sh --publish-headers "$DISTRIBUTION_ID"` to upload and invalidate only the two Orion HTML pages, their two stylesheets and the shared navigation script. This leaves the live portfolio homepage, demo image and chat scripts untouched. Use the regular publisher for the first deployment.


## Update only the case study

For an existing Orion installation, use the scoped publisher:

```bash
bash scripts/deploy_case_study.sh --preview
bash scripts/deploy_case_study.sh --publish "$DISTRIBUTION_ID"
```

This backs up the existing local case study, shared stylesheet and demo HTML; uploads only those three files; copies them to the existing local portfolio; and requests invalidation of their exact paths. The demo HTML is changed only to replace the obsolete Roadmap navigation link with Decisions. The home page, demo scripts and image are not replaced. The added CSS applies only to the case-study page. A failed AWS upload may leave partial remote changes; rerun after fixing access. No IAM updates or deletion occur.
