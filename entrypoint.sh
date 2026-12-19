#!/bin/sh
set -eu
export BACKEND_URL="${BACKEND_URL:-http://delivery-${AIOS_ENV:-test}-petclinic-api:8080}"
envsubst '${BACKEND_URL}' < /etc/nginx/petclinic.conf.template > /tmp/petclinic.conf
exec nginx -c /tmp/petclinic.conf -g 'daemon off;'
