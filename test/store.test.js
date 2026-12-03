import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
  createTodo,
  deleteTodo,
  getTodo,
  listTodos,
  resetStore,
} from "../src/store.js";

describe("store", () => {
  beforeEach(() => resetStore());

  it("creates a todo with a trimmed title", () => {
    const todo = createTodo("  buy milk ");
    assert.equal(todo.title, "buy milk");
    assert.equal(todo.done, false);
  });

  it("rejects an empty title", () => {
    assert.throws(() => createTodo("   "), /title is required/);
  });

  it("lists all todos when no filter is given", () => {
    createTodo("a");
    createTodo("b");
    assert.equal(listTodos().length, 2);
  });

  it("deletes a todo", () => {
    const todo = createTodo("a");
    assert.equal(deleteTodo(todo.id), true);
    assert.equal(getTodo(todo.id), null);
  });
});
