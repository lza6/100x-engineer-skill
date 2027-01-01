# Attack classes

A class is a place to look, not a finding. A finding still names who can do it, the input or action, the check or boundary it crosses, and what they get. Walk every unit against this list.

## Find the boundary first

- What does this code take from something it does not control? HTTP routes with their query, body and headers; file uploads; CLI arguments; environment variables; webhooks; WebSocket, SSE and postMessage; URL parameters, hash and localStorage in the client; files in a format (archives, images, CSV, JSON, templates); responses from another service; a dependency's own behavior.
- Who can reach it? The public internet, any signed-in account, another tenant, a teammate, the owner's own browser, a file the owner opens. Name the strongest caller who can reach this code.
- What stands between the caller and the effect? A login, a session or token check, a per-object ownership check, admin against user, server against client, a sandbox against the host, a signature, a size or rate limit. Where the answer is nothing, the boundary is the question.

## Injection

- SQL built by joining strings; ORDER BY, table and column names taken from input.
- Shell commands with a user part in them, including arguments to git, tar, ffmpeg or curl.
- HTML and templates built from input: script, attribute, href and style contexts; innerHTML, v-html and their kin.
- Code that runs from input: eval, new Function, a dynamic import with a user path, YAML, JSON or pickle deserialization, prototype keys like __proto__ and constructor.
- Regular expressions built from input; paths built by joining input.

## Access control

- A route that skips the check its neighbours have; a handler that trusts a user id, tenant id or role value sent by the client.
- An object read or written by an id the caller chooses (an invoice, an order, a message, a file): check that the caller owns it.
- A check done in the UI only; an admin or internal path the public can reach; a default that allows.
- A signed token or session whose claims are trusted without verifying the signature, the expiry and the issuer.

## Files and resources

- A path joined from input that can climb out with .. or a drive letter; uploads stored under a name the caller controls; extracted archives (zip slips).
- A URL the server fetches for the caller: scheme, host and redirects all in reach (localhost, metadata addresses, file://).
- Files read, written or served without a size, type or count limit.

## Secrets and crypto

- Keys, tokens, passwords or cookies committed, or in client bundles, logs, error messages or URLs.
- Crypto built by hand: ECB, a missing or reused nonce, a fast hash for passwords, Math.random or the clock for tokens, comparisons that leak timing.
- Personal data sent to another service, logged, or kept after it is no longer needed.

## Business logic

- Prices, quantities, discounts, credits or roles computed from values the client sends; negative numbers; the same action done twice.
- A step that can be skipped by sending its request directly (pay after the order exists, verify before the phone is confirmed).
- Rate and quota checks the caller can reset by changing identity, or that only one path enforces.

## State and time

- A state that ended, expired or was revoked and is still accepted: tokens without expiry, codes reusable, logout that does not revoke, a reset link that lives forever.
- A gap between check and use: two requests, two tabs, a retry.
- Another path to the same result that skips the check: an old endpoint, a bulk route, an import.

## Supply chain and runtime

- A dependency pinned to a version with a known advisory that this code actually reaches.
- A postinstall script, a curl-piped-to-shell install, an unpinned download, a CI workflow that runs a fork's code with a token.
- Error output, stack traces or debug pages that show internals; a dependency default the code leaves on (debug mode, CORS star, an open admin page).

## LLM and agent surfaces, when the product has them

- Text the product reads (pages, files, tool output, model output) that reaches a prompt with power: can it give the model orders, call a tool, spend money or read files?
- Model output rendered as HTML, or passed to a shell; tool arguments taken from the model unchecked.

## Then ask, for every candidate

1. Who can do it, in one phrase?
2. What input or action do they use?
3. Which check does it cross, or which check should have stopped it?
4. What do they get?

Not all four: not a finding. It goes in the reply, not in findings.md.
