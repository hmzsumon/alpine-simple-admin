# Alpine Local Server 1.1.32

Menu Add/Edit now saves safely while counter orders advance the workspace.
Configuration changes compare the original edited records with the latest
server data, retain other users' changes and retry revision races. Conflicting
edits to the same item keep the form open for review.

The Staff role list now includes the protected **Super Admin** system role,
with the same permissions and mobile access as Owner. Assign it from Staff &
permissions. Existing staff accounts and the primary Owner identity retain
their current roles until explicitly changed. Ordinary custom roles cannot
impersonate this system role.

The embedded Admin pages include these updates. Install this Server update
on the restaurant server PC to use them from the existing Admin desktop app.

Validation: 92 API tests, both targeted SQLite regressions, Admin typecheck
and production build, 199 menu SKUs, and 9 server startup tests passed. The
broader legacy Admin suite has the same 19 existing failures on the unchanged
baseline; the added workspace-save regression passes.
