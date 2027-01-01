#!/usr/bin/env bash
# Sync and publish the existing Orion case study and demo navigation. Bash 3.2+.
set -euo pipefail
export AWS_PAGER=""
repo="$(cd "$(dirname "$0")/.." && pwd)"
site="$HOME/hireedward"
bucket=hireedwardthornton.click
page=orion-national-bank.html
css=orion-assets/portfolio.css
demo=orion-demo/index.html
mode=${1:---preview}
case "$mode" in
 --preview) [[ $# -le 1 ]] || exit 2 ;;
 --publish) [[ $# -eq 2 || $# -eq 3 ]] && [[ "$2" =~ ^[A-Z0-9]+$ ]] || exit 2 ;;
 *) echo "Usage: $0 --preview | --publish DISTRIBUTION_ID [AWS_PROFILE]" >&2; exit 2 ;;
esac
for f in "$site/$page" "$site/$css" "$site/$demo" "$repo/dist/index.html" "$repo/dist/$css"; do
  [[ -s "$f" && -f "$f" && ! -L "$f" ]] || { echo "Missing or unexpected file: $f" >&2; exit 1; }
done
[[ ! -L "$site" && ! -L "$site/orion-assets" && ! -L "$site/orion-demo" ]] || exit 1
grep -Fq 'class="case-study"' "$site/$page" || { echo "Unexpected local case study." >&2; exit 1; }
grep -Fq 'ORION_PROJECT_CARD_START' "$site/index.html" || { echo "Existing portfolio installation not detected." >&2; exit 1; }
old_link='<a href="../orion-national-bank.html#roadmap">Roadmap</a>'
new_link='<a href="../orion-national-bank.html#decisions">Decisions</a>'
if ! grep -Fq "$old_link" "$site/$demo" && ! grep -Fq "$new_link" "$site/$demo"; then
  echo "Unexpected demo navigation. No changes made." >&2; exit 1
fi
printf 'Local: %s\nRemote: s3://%s/\nFiles: %s, %s, %s (navigation only)\n' "$site" "$bucket" "$page" "$css" "$demo"
if [[ "$mode" == --preview ]]; then echo 'Preview only; no local edits or AWS calls.'; exit 0; fi
profile=${3:-}
run_aws() {
 if [[ -n "$profile" ]]; then aws --profile "$profile" "$@"; else aws "$@"; fi
}
run_aws sts get-caller-identity --query Arn --output text
backup="$(mktemp -d "$HOME/orion-case-backup.XXXXXXXX")"
cp "$site/$page" "$backup/orion-national-bank.html"
cp "$site/$css" "$backup/portfolio.css"
cp "$site/$demo" "$backup/demo-index.html"
# Preserve existing local demo content; change only the obsolete navigation link.
sed "s|$old_link|$new_link|g" "$site/$demo" > "$backup/demo-index.updated.html"
echo "Local backups: $backup"
# Upload asset before HTML: no delete or whole-site sync.
run_aws s3 cp "$repo/dist/$css" "s3://$bucket/$css" --content-type text/css --no-progress
run_aws s3 cp "$repo/dist/index.html" "s3://$bucket/$page" --content-type text/html --no-progress
run_aws s3 cp "$backup/demo-index.updated.html" "s3://$bucket/$demo" --content-type text/html --no-progress
cp "$backup/demo-index.updated.html" "$site/$demo"
cp "$repo/dist/$css" "$site/$css"
cp "$repo/dist/index.html" "$site/$page"
run_aws cloudfront create-invalidation --distribution-id "$2" --paths "/$page" "/$css" "/$demo" --query 'Invalidation.[Id,Status]' --output text
echo "Updated Orion locally and uploaded the three scoped files. Verify after invalidation completes."
