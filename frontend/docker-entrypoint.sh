#!/bin/sh
set -eu

: "${VITE_API_URL:=}"
export VITE_API_URL
envsubst '${VITE_API_URL}' < /usr/share/nginx/html/runtime-config.js.template > /usr/share/nginx/html/runtime-config.js

exec nginx -g 'daemon off;'
