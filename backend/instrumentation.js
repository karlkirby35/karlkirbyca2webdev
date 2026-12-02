import { register } from "node:module";

// Name this application in Grafana
process.env.OTEL_SERVICE_NAME ||= "dropbox-api";

// Enable instrumentation for the packages this backend uses
process.env.OTEL_NODE_ENABLED_INSTRUMENTATIONS ||=
  "http,express,mysql2,aws-sdk,pino,runtime-node";

// Skip cloud resource detector checks
process.env.OTEL_NODE_RESOURCE_DETECTORS ||= "env,host,serviceinstance";

register("@opentelemetry/instrumentation/hook.mjs", import.meta.url);

await import("@opentelemetry/auto-instrumentations-node/register");
