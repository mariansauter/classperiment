# Security Policy

## Supported versions

Only the latest release receives security fixes. It is the version running at
https://classperiment.com (shown in the page footer and at `/api/health`).

## Reporting a vulnerability

Please do not open a public issue for security problems. Report them privately
in this repository via **Security → Report a vulnerability**. If that is not
possible, use the contact given in the legal notice at
https://classperiment.com/en/impressum.

Helpful details are the affected URL or file, steps to reproduce, and the
impact you expect. Classperiment is maintained within a university teaching
project, so responses are best effort; confirmed issues are fixed in a patch
release and credited in the changelog unless you prefer otherwise.

## Scope

In scope are the code in this repository and its deployment at
classperiment.com. Please do not run load or denial-of-service tests against
the live site and do not access data that is not yours — test against a local
instance instead (see the README). Vulnerabilities in third-party software
such as Next.js should be reported to those projects.
