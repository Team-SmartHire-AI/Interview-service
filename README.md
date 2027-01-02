# SmartHire Interview Service

Based on the [Common Clean Architecture starter](https://github.com/Team-SmartHire-AI/Common/tree/21b02f8/clean-backend-starter).

Run `npm ci` and `npm run dev`, then check [service health](http://localhost:3004/health).
Copy `.env.example` to `.env` to override the defaults.

HTTP routes and controllers live in `src/presentation`. Application use cases depend on
domain interfaces. The container in `src/composition` injects infrastructure implementations.

Use extensionless relative imports in TypeScript. NodeNext compiles this CommonJS package for Node.js.

Run `npm run format:check`, `npm run lint`, `npm run typecheck` and `npm test` before building.
Use `npm run build` followed by `npm start` to run the compiled service.

## Provision the interview outbox

Use two PostgreSQL login roles in the same Interview database. The example role names below match the local SmartHire Docker setup. Create the roles through your database provisioning process and keep credentials in the deployment secret store.

- `DATABASE_URL` uses `interview_dashboard` to read schedules. It needs no outbox access.
- `DASHBOARD_OUTBOX_URL` uses `interview_dashboard_relay` to read pending events and acknowledge them by changing only `pending`. Set `RABBITMQ_URL` as well to enable delivery.

After creating the interview tables, run the following from the repository root in a psql session connected to the Interview database as its owner. Replace role names if they differ. The trigger function runs as its owner, so the publisher does not need to insert events.

```sql
\set ON_ERROR_STOP on
\i scripts/dashboard-outbox.sql
GRANT USAGE ON SCHEMA public TO interview_dashboard, interview_dashboard_relay;
GRANT SELECT ON public.interviews, public.interview_schedules TO interview_dashboard;
GRANT SELECT, UPDATE (pending) ON public.dashboard_outbox TO interview_dashboard_relay;
```

Verify as the relay login. Expect true, true, false and false respectively. Check inherited role permissions if either of the last two is true.

```sql
SELECT has_table_privilege('public.dashboard_outbox', 'SELECT') AS can_read,
       has_column_privilege('public.dashboard_outbox', 'pending', 'UPDATE') AS can_ack,
       has_table_privilege('public.dashboard_outbox', 'UPDATE') AS can_update_all,
       has_table_privilege('public.dashboard_outbox', 'DELETE') AS can_delete;
```
