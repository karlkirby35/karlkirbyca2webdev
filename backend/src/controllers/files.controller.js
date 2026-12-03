import * as filesService from "../services/files.service.js";
import { HttpError } from "../utils/httpError.js";
import { metrics, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("dropbox-api");

// Creates the app's own metrics
const meter = metrics.getMeter("dropbox-api");
const filesUploaded = meter.createCounter("files.uploaded", {
  description: "Files uploaded",
});

// Initialise the counter
filesUploaded.add(0);

// GET /api/files?q=...&starred=true
export async function listFiles(req, res) {
  const files = await filesService.listFiles(req.user.internalId, {
    search: req.query.q,
    starredOnly: req.query.starred === "true",
  });
  res.json(files);
}

// POST /api/files
export async function uploadFiles(req, res) {
  if (!req.files || req.files.length === 0) {
    throw new HttpError(400, "Choose at least one file to upload");
  }

  const uploadedFiles = await tracer.startActiveSpan(
    "process file upload",
    async (span) => {
      span.setAttribute("files.count", req.files.length);

      try {
        return await filesService.addFiles(req.user.internalId, req.files);
      } finally {
        span.end();
      }
    },
  );

  filesUploaded.add(uploadedFiles.length);

  req.log.info(
    {
      file_ids: uploadedFiles.map((file) => file.id),
      file_count: uploadedFiles.length,
    },
    "Files uploaded successfully",
  );

  trace.getActiveSpan()?.setAttribute("file.id", uploadedFiles[0].id);

  res.status(201).json(uploadedFiles);
}

// PATCH /api/files/:id
export async function updateFile(req, res) {
  const file = await filesService.updateFile(
    req.user.internalId,
    req.params.id,
    req.body,
  );
  res.json(file);
}

// DELETE /api/files/:id
export async function deleteFile(req, res) {
  await filesService.deleteFile(req.user.internalId, req.params.id);
  res.status(204).end();
}
