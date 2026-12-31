#!/usr/bin/env bash
# Publish only the synced Orion pages and their portfolio entry. Bash 3.2+.
set -euo pipefail
export AWS_PAGER=""
bucket=hireedwardthornton.click
site="$HOME/hireedward"
keys=(
  orion-assets/portfolio.css
  orion-assets/portfolio.js
  orion-demo/orion-card.webp
  orion-demo/demo.css
  orion-demo/scenarios.js
  orion-demo/chat.js
  orion-demo/index.html
  orion-national-bank.html
  index.html
)
paths=("/" "/index.html" "/orion-national-bank.html" "/orion-assets/*" "/orion-demo/*")
usage() {
  echo "Usage: bash scripts/publish_orion.sh [--preview | --policy | --publish DISTRIBUTION_ID [AWS_PROFILE_NAME] | --publish-headers DISTRIBUTION_ID [AWS_PROFILE_NAME]]" >&2
  exit 2
}
mode=${1:---preview}
case "$mode" in
  --policy)
    [[ $# -eq 1 ]] || usage
    # Print a proposed IAM identity policy only. Never change IAM here.
    printf '%s\n' '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":"s3:PutObject","Resource":['
    sep=""
    for key in "${keys[@]}"; do
      printf '%s"arn:aws:s3:::%s/%s"' "$sep" "$bucket" "$key"
      sep=$',\n'
    done
    printf '\n%s\n' ']}]}'
    exit 0 ;;
  --preview) [[ $# -le 1 ]] || usage ;;
  --publish|--publish-headers)
    [[ $# -eq 2 || $# -eq 3 ]] || usage
    if [[ "$mode" == --publish-headers ]]; then
      keys=(orion-assets/portfolio.css orion-assets/portfolio.js orion-demo/demo.css orion-demo/index.html orion-national-bank.html)
      paths=()
      for key in "${keys[@]}"; do paths+=("/$key"); done
    fi
    distribution=$2
    [[ "$distribution" =~ ^[A-Z0-9]+$ ]] || usage
    ;;
  *) usage ;;
esac

for key in "${keys[@]}"; do
  if [[ ! -s "$site/$key" || ! -f "$site/$key" || -L "$site/$key" || -L "$site/${key%%/*}" ]]; then
    echo "Missing or unexpected portfolio file: $key. Run scripts/sync_portfolio.sh first." >&2
    exit 1
  fi
done
if ! grep -Fq '<!-- ORION_PROJECT_CARD_START -->' "$site/index.html" ||
   ! grep -Fq '../orion-national-bank.html#architecture' "$site/orion-demo/index.html"; then
  echo "Orion portfolio sync is incomplete. No uploads attempted." >&2
  exit 1
fi
if [[ "$mode" == --preview ]]; then
  printf 'Local source: %s\nDestination: s3://%s/\n' "$site" "$bucket"
  printf '  %s\n' "${keys[@]}"
  echo 'Preview only. No AWS calls or permissions checks performed.'
  exit 0
fi

run_aws() {
  if [[ -n "$profile" ]]; then
    aws --profile "$profile" "$@"
  else
    aws "$@"
  fi
}
profile=${3:-}
run_aws sts get-caller-identity --query Arn --output text
for key in "${keys[@]}"; do
  case "$key" in
    *.webp) mime=image/webp ;;
    *.css) mime=text/css ;;
    *.js) mime=application/javascript ;;
    *.html) mime=text/html ;;
    *) exit 2 ;;
  esac
  if ! run_aws s3 cp "$site/$key" "s3://$bucket/$key" --content-type "$mime" --no-follow-symlinks --no-progress; then
    echo "Upload failed at $key. Earlier uploads may have succeeded. Skipping invalidation." >&2
    exit 1
  fi
done
echo "All ${#keys[@]} uploads succeeded. Requesting a CloudFront invalidation."
run_aws cloudfront create-invalidation --distribution-id "$distribution" \
  --paths "${paths[@]}" \
  --query 'Invalidation.[Id,Status]' --output text
echo 'Invalidation submitted. Verify both pages after CloudFront finishes.'
