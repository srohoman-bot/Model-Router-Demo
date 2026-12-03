import http from "node:http";
import { pathToFileURL } from "node:url";
import {
  completeTodo,
  createTodo,
  deleteTodo,
  listTodos,
} from "./store.js";

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(body === undefined ? "" : JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const match = url.pathname.match(/^\/todos(?:\/(\d+)(\/complete)?)?$/);

    if (!match) {
      return send(res, 404, { error: "not found" });
    }

    const id = match[1] ? Number(match[1]) : null;
    const isComplete = Boolean(match[2]);

    try {
      if (req.method === "GET" && id === null) {
        const done = url.searchParams.get("done");
        return send(res, 200, listTodos(done === null ? undefined : done));
      }

      if (req.method === "POST" && id === null) {
        const body = await readJson(req);
        return send(res, 201, createTodo(body.title));
      }

      if (req.method === "POST" && id !== null && isComplete) {
        const todo = completeTodo(id);
        return todo ? send(res, 200, todo) : send(res, 404, { error: "not found" });
      }

      if (req.method === "DELETE" && id !== null) {
        return deleteTodo(id) ? send(res, 204) : send(res, 404, { error: "not found" });
      }

      return send(res, 405, { error: "method not allowed" });
    } catch (error) {
      return send(res, 400, { error: error.message });
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3000);
  createServer().listen(port, () => {
    console.log(`Model-Router-Demo listening on http://localhost:${port}`);
  });
}
