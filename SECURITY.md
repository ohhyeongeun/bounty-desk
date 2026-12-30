# Security Policy

## Local-Only Security Model

Bounty Desk is a single-file offline web application (`index.html`) protected by a strict Content Security Policy (`default-src 'none'; base-uri 'none'; form-action 'none'`). It makes no outbound network requests and stores no data on remote servers.

- Never commit real vulnerability reports, exported workspace JSON files (`bounty-*.json`), Markdown reports (`bounty-*.md`), or evidence screenshots to public issues or repositories.
- Automated secret masking covers common token, header, email, and phone patterns only; always review reports and redactions manually before submission.

## Reporting a Vulnerability

Please do not open a public issue for a suspected security issue in Bounty Desk itself. Use GitHub's private vulnerability reporting for this repository or contact the maintainer privately with reproduction steps using synthetic data only.
