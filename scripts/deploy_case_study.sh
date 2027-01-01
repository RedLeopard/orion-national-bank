#!/usr/bin/env bash
# Sync and publish the existing Orion case study only. Bash 3.2+.
set -euo pipefail
export AWS_PAGER=""
repo="$(cd "$(dirname "$0")/.." && pwd)"
site="$HOME/hireedward"
bucket=hireedwardthornton.click
page=orion-national-bank.html
css=orion-assets/portfolio.css
mode=${1:---preview}
case "$mode" in
 --preview) [[ $# -le 1 ]] || exit 2 ;;
 --publish) [[ $# -eq 2 || $# -eq 3 ]] && [[ "$2" =~ ^[A-Z0-9]+$ ]] || exit 2 ;;
 *) echo "Usage: $0 --preview | --publish DISTRIBUTION_ID [AWS_PROFILE]" >&2; exit 2 ;;
esac
for f in "$site/$page" "$site/$css" "$site/orion-demo/index.html" "$repo/dist/index.html" "$repo/dist/$css"; do
  [[ -s "$f" && -f "$f" && ! -L "$f" ]] || { echo "Missing or unexpected file: $f" >&2; exit 1; }
done
[[ ! -L "$site" && ! -L "$site/orion-assets" ]] || exit 1
grep -Fq 'class="case-study"' "$site/$page" || { echo "Unexpected local case study." >&2; exit 1; }
grep -Fq 'ORION_PROJECT_CARD_START' "$site/index.html" || { echo "Existing portfolio installation not detected." >&2; exit 1; }
printf 'Local: %s\nRemote: s3://%s/\nFiles: %s and %s\n' "$site" "$bucket" "$page" "$css"
if [[ "$mode" == --preview ]]; then echo 'Preview only; no local edits or AWS calls.'; exit 0; fi
profile=${3:-}
run_aws() {
 if [[ -n "$profile" ]]; then aws --profile "$profile" "$@"; else aws "$@"; fi
}
run_aws sts get-caller-identity --query Arn --output text
backup="$(mktemp -d "$HOME/orion-case-backup.XXXXXXXX")"
cp "$site/$page" "$backup/orion-national-bank.html"
cp "$site/$css" "$backup/portfolio.css"
echo "Local backups: $backup"
# Upload asset before HTML: no delete or whole-site sync.
run_aws s3 cp "$repo/dist/$css" "s3://$bucket/$css" --content-type text/css --no-progress
run_aws s3 cp "$repo/dist/index.html" "s3://$bucket/$page" --content-type text/html --no-progress
cp "$repo/dist/$css" "$site/$css"
cp "$repo/dist/index.html" "$site/$page"
run_aws cloudfront create-invalidation --distribution-id "$2" --paths "/$page" "/$css" --query 'Invalidation.[Id,Status]' --output text
echo "Updated Orion locally and uploaded both files. Verify after invalidation completes."
