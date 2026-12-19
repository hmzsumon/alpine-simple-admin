# Local Server 1.1.39 — Local sales first

- Local SQLite startup uses the existing transactional sync queue instead of re-enumerating and requeueing the restaurant on every restart. Saved entries, frozen batches and acknowledgements are retained.
- The LAN listener opens before background cloud synchronization, photo caching and default stock setup. An unavailable cloud does not hold up local readiness.
- Loopback probes have a total deadline, including partial/trickling responses, so status and recovery gates can retry.
- A failed Admin startup recovers independently and retains the listening local order API.
- Startup logs identify the stage and process exit time. The manager no longer displays a false zero queue while its API is unavailable.

Verified with an isolated restaurant, an unresponsive fake cloud and 20,000 retained queue entries: three boots, offline login/order/payment, exact retries and retained paid bills/sessions across forced restarts. Manager recovery, SQLite rollback/durability and mirror acknowledgement tests passed. No live restaurant records or physical printers were used.

Server PC: select **Stop and exit**, install this update over the existing installation using the same Windows account, then reopen Alpine Local Server. Keep the saved database and settings. Do not repeat Owner setup or reset the database. Check `http://127.0.0.1:4250/health` for `status: ok` before checking the Counter LAN connection. Counter remains 1.0.53.
