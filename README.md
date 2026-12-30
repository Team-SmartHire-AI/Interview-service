# SmartHire Interview Service

Based on the [Common Clean Architecture starter](https://github.com/Team-SmartHire-AI/Common/tree/21b02f8/clean-backend-starter).

Run `npm ci` and `npm run dev`, then check [service health](http://localhost:3004/health).
Copy `.env.example` to `.env` to override the defaults.

HTTP routes and controllers live in `src/presentation`. Application use cases depend on
domain interfaces. The container in `src/composition` injects infrastructure implementations.

Use extensionless relative imports in TypeScript. NodeNext compiles this CommonJS package for Node.js.

Run `npm run format:check`, `npm run lint`, `npm run typecheck` and `npm test` before building.
Use `npm run build` followed by `npm start` to run the compiled service.
