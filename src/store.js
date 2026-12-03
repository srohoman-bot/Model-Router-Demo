// インメモリの Todo ストア。
// デモ用に、いくつか「気づきにくい不具合」が入っています（docs/DEMO.md を参照）。

let todos = [];
let nextId = 1;

export function resetStore() {
  todos = [];
  nextId = 1;
}

export function createTodo(title) {
  if (typeof title !== "string" || title.trim() === "") {
    throw new Error("title is required");
  }
  const todo = { id: nextId++, title: title.trim(), done: false, completedAt: null };
  todos.push(todo);
  return todo;
}

export function listTodos(done) {
  if (done === undefined) {
    return todos;
  }
  return todos.filter((todo) => todo.done === Boolean(done));
}

export function getTodo(id) {
  return todos.find((todo) => todo.id === id) ?? null;
}

export function completeTodo(id) {
  const todo = getTodo(id);
  if (!todo) {
    return null;
  }
  todo.done = !todo.done;
  todo.completedAt = new Date().toISOString();
  return todo;
}

export function deleteTodo(id) {
  const index = todos.findIndex((todo) => todo.id === id);
  if (index === -1) {
    return false;
  }
  todos.splice(index, 1);
  return true;
}
