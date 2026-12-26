#!/usr/bin/env bash
# Switches on the website's browser protection settings (security headers) in
# CloudFront: creates or updates the response headers policy described in
# deploy/security-headers.json and attaches it to every behaviour of the
# distribution. Safe to run on every deploy. Needs DISTRIBUTION_ID.
set -euo pipefail
: "${DISTRIBUTION_ID:?DISTRIBUTION_ID is required}"
CONFIG=deploy/security-headers.json
NAME=$(jq -r .Name "$CONFIG")

ID=$(aws cloudfront list-response-headers-policies --type custom \
  --query "ResponseHeadersPolicyList.Items[?ResponseHeadersPolicy.ResponseHeadersPolicyConfig.Name=='$NAME'].ResponseHeadersPolicy.Id | [0]" \
  --output text)

if [ -z "$ID" ] || [ "$ID" = "None" ]; then
  ID=$(aws cloudfront create-response-headers-policy --response-headers-policy-config "file://$CONFIG" \
    --query ResponseHeadersPolicy.Id --output text)
  echo "Created security headers policy $ID"
else
  ETAG=$(aws cloudfront get-response-headers-policy --id "$ID" --query ETag --output text)
  aws cloudfront update-response-headers-policy --id "$ID" --if-match "$ETAG" \
    --response-headers-policy-config "file://$CONFIG" > /dev/null
  echo "Updated security headers policy $ID"
fi

aws cloudfront get-distribution-config --id "$DISTRIBUTION_ID" > dist-config.json
ETAG=$(jq -r .ETag dist-config.json)
jq --arg id "$ID" '.DistributionConfig
  | .DefaultCacheBehavior.ResponseHeadersPolicyId = $id
  | if (.CacheBehaviors.Quantity // 0) > 0 then .CacheBehaviors.Items |= map(.ResponseHeadersPolicyId = $id) else . end' \
  dist-config.json > dist-config-new.json

if jq -e --arg id "$ID" '.DistributionConfig.DefaultCacheBehavior.ResponseHeadersPolicyId == $id
    and ([.DistributionConfig.CacheBehaviors.Items[]?.ResponseHeadersPolicyId] | all(. == $id))' dist-config.json > /dev/null; then
  echo "The distribution already uses it."
else
  aws cloudfront update-distribution --id "$DISTRIBUTION_ID" --if-match "$ETAG" \
    --distribution-config file://dist-config-new.json > /dev/null
  echo "Attached the security headers to the distribution."
fi
rm -f dist-config.json dist-config-new.json
