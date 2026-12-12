import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_SCHEMA_PATH = resolve(__dirname, '../schemas/vibechord-mcp-tools.json');

export function loadToolRegistry(schemaPath = DEFAULT_SCHEMA_PATH) {
  const raw = readFileSync(schemaPath, 'utf8');
  const parsed = JSON.parse(raw);
  const byName = new Map();
  for (const tool of parsed.tools || []) {
    byName.set(tool.name, tool);
  }
  return { specVersion: parsed.specVersion, provider: parsed.provider, byName };
}

export function validateToolCall(registry, toolName, args) {
  const errors = [];
  const tool = registry.byName.get(toolName);
  if (!tool) {
    return { valid: false, errors: [`Unknown MCP tool: ${toolName}`] };
  }
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    return { valid: false, errors: ['Tool arguments must be a JSON object'] };
  }

  const schema = tool.inputSchema || {};
  for (const req of schema.required || []) {
    if (args[req] === undefined || args[req] === null || args[req] === '') {
      errors.push(`Missing required field: ${req}`);
    }
  }

  const props = schema.properties || {};
  for (const [key, value] of Object.entries(args)) {
    const def = props[key];
    if (!def) continue;
    if (def.type === 'string' && typeof value !== 'string') {
      errors.push(`Field "${key}" must be a string`);
    } else if (def.type === 'number' && (typeof value !== 'number' || Number.isNaN(value))) {
      errors.push(`Field "${key}" must be a number`);
    } else if (def.type === 'integer' && !Number.isInteger(value)) {
      errors.push(`Field "${key}" must be an integer`);
    } else if (def.type === 'boolean' && typeof value !== 'boolean') {
      errors.push(`Field "${key}" must be a boolean`);
    } else if (def.type === 'array' && !Array.isArray(value)) {
      errors.push(`Field "${key}" must be an array`);
    }

    if (typeof value === 'number') {
      if (def.minimum !== undefined && value < def.minimum) {
        errors.push(`Field "${key}" must be >= ${def.minimum}`);
      }
      if (def.maximum !== undefined && value > def.maximum) {
        errors.push(`Field "${key}" must be <= ${def.maximum}`);
      }
    }
    if (def.enum && !def.enum.includes(value)) {
      errors.push(`Field "${key}" must be one of: ${def.enum.join(', ')}`);
    }
  }

  return { valid: errors.length === 0, errors };
}
