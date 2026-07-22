# Privacy and security

The default mock provider is deterministic and fully offline. The UI stores receipts locally in IndexedDB only. Prompt Orchestra does not ship telemetry, analytics, or a server.

The optional compatible provider adapter sends the rendered prompt to the endpoint you configure. Its API key is supplied by the caller, is not written to a receipt, and key-shaped values in failure messages are redacted. Treat workflow inputs and exported receipts as potentially sensitive; inspect them before sharing.
