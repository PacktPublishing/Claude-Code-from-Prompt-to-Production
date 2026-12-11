import { Router } from "express";
import { randomUUID } from "node:crypto";
import { getDatabase } from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";
import { validateStringLength } from "../middleware/sanitize.js";

export const templatesRouter = Router();
templatesRouter.use(authenticateToken);

interface TemplateBody {
  name: string;
  titleTemplate: string;
  descriptionTemplate?: string;
  defaultPriority?: string;
  tags?: string;
}

// GET /api/templates
templatesRouter.get("/", (req, res) => {
  const userId = req.user!.userId;
  const db = getDatabase();

  const templates = db.prepare(
    `SELECT * FROM task_templates
     WHERE userId = ?
     ORDER BY name ASC`
  ).all(userId);

  res.json(templates);
});

// GET /api/templates/:id
templatesRouter.get("/:id", (req, res) => {
  const userId = req.user!.userId;
  const db = getDatabase();
  const { id } = req.params;

  const template = db.prepare(
    "SELECT * FROM task_templates WHERE id = ? AND userId = ?"
  ).get(id, userId);

  if (!template) {
    res.status(404).json({ error: "Template not found" });
    return;
  }

  res.json(template);
});

// POST /api/templates
templatesRouter.post("/", (req, res) => {
  const userId = req.user!.userId;
  const db = getDatabase();
  const { name, titleTemplate, descriptionTemplate, defaultPriority, tags } =
    req.body as TemplateBody;

  const nameError = validateStringLength(name ?? "", 2, 100, "Name");
  if (nameError) {
    res.status(400).json({ error: nameError });
    return;
  }

  const titleError = validateStringLength(titleTemplate ?? "", 3, 200, "Title template");
  if (titleError) {
    res.status(400).json({ error: titleError });
    return;
  }

  const id = randomUUID();
  db.prepare(
    `INSERT INTO task_templates (id, name, titleTemplate, descriptionTemplate, defaultPriority, tags, userId)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    name,
    titleTemplate,
    descriptionTemplate ?? "",
    defaultPriority ?? "medium",
    tags ?? "",
    userId
  );

  const template = db.prepare("SELECT * FROM task_templates WHERE id = ?").get(id);
  res.status(201).json(template);
});

// PUT /api/templates/:id
templatesRouter.put("/:id", (req, res) => {
  const userId = req.user!.userId;
  const db = getDatabase();
  const { id } = req.params;
  const { name, titleTemplate, descriptionTemplate, defaultPriority, tags } =
    req.body as TemplateBody;

  const existing = db.prepare(
    "SELECT id FROM task_templates WHERE id = ? AND userId = ?"
  ).get(id, userId);

  if (!existing) {
    res.status(404).json({ error: "Template not found" });
    return;
  }

  db.prepare(
    `UPDATE task_templates
     SET name = ?, titleTemplate = ?, descriptionTemplate = ?,
         defaultPriority = ?, tags = ?, updatedAt = datetime('now')
     WHERE id = ? AND userId = ?`
  ).run(name, titleTemplate, descriptionTemplate ?? "", defaultPriority ?? "medium", tags ?? "", id, userId);

  const template = db.prepare("SELECT * FROM task_templates WHERE id = ?").get(id);
  res.json(template);
});

// DELETE /api/templates/:id
templatesRouter.delete("/:id", (req, res) => {
  const userId = req.user!.userId;
  const db = getDatabase();
  const { id } = req.params;

  const result = db.prepare(
    "DELETE FROM task_templates WHERE id = ? AND userId = ?"
  ).run(id, userId);

  if (result.changes === 0) {
    res.status(404).json({ error: "Template not found" });
    return;
  }

  res.json({ message: "Template deleted" });
});

// POST /api/templates/from-template/:templateId
templatesRouter.post("/from-template/:templateId", (req, res) => {
  const userId = req.user!.userId;
  const db = getDatabase();
  const { templateId } = req.params;
  const { variables } = req.body as { variables?: Record<string, string> };

  const template = db.prepare(
    "SELECT * FROM task_templates WHERE id = ? AND userId = ?"
  ).get(templateId, userId) as {
    titleTemplate: string;
    descriptionTemplate: string;
    defaultPriority: string;
    tags: string;
  } | undefined;

  if (!template) {
    res.status(404).json({ error: "Template not found" });
    return;
  }

  // Replace variables in the template (format: {{variable}})
  let title = template.titleTemplate;
  let description = template.descriptionTemplate;

  if (variables) {
    for (const [key, value] of Object.entries(variables)) {
      const placeholder = `{{${key}}}`;
      title = title.replace(placeholder, value);
      description = description.replace(placeholder, value);
    }
  }

  const id = randomUUID();
  db.prepare(
    `INSERT INTO tasks (id, title, description, priority, status, tags, userId)
     VALUES (?, ?, ?, ?, 'pending', ?, ?)`
  ).run(id, title, description, template.defaultPriority, template.tags, userId);

  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  res.status(201).json(task);
});
