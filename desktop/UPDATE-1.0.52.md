# Alpine Cash Counter 1.0.52

F5 and Save & collect bill now clear the submitted entry as soon as the local
transaction commits. A delayed or failed screen refresh can no longer restore
the just-printed bill's items into the entry form.

- Applies to the main counter, second counter and separate order windows.
- Keeps drafts in other channels and windows; a failed save retains its items.
- Reads each window's draft and completion marker together. Saving and printing
  keep the existing local transaction and print queue behavior.

Validation: 133 desktop tests, TypeScript checks, and the real Electron renderer
with injected refresh failures for F5/F6, a second counter and a child window.
The renderer test uses isolated SQLite data and performs no physical printing.
The packaged app passed the same renderer checks before publication.
