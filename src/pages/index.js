import { useEffect, useState } from "react";

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function fmt(ts) {
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return "-";
  }
}

export default function Index() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("todo");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDescription, setEditingDescription] = useState("");

  const [dark, setDark] = useState(false);

  useEffect(() => {
    // Load todos
    const raw = localStorage.getItem("todos:v1");
    if (raw) setTodos(JSON.parse(raw));

    // Load theme
    const themeRaw = localStorage.getItem("theme:v1");
    if (themeRaw) setDark(themeRaw === "dark");
    else setDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);

  useEffect(() => {
    localStorage.setItem("todos:v1", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem("theme:v1", dark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  function addTodo(e) {
    e.preventDefault();
    doAdd();
  }

  function doAdd() {
    const t = title.trim();
    if (!t) return;
    const now = Date.now();
    setTodos([
      {
        id: uid(),
        title: t,
        description: description.trim(),
        completed: false,
        createdAt: now,
        updatedAt: now,
      },
      ...todos,
    ]);
    setTitle("");
    setDescription("");
  }

  function deleteTodo(id) {
    setTodos(todos.filter((t) => t.id !== id));
  }

  function toggleComplete(id) {
    const now = Date.now();
    setTodos(
      todos.map((it) =>
        it.id === id
          ? { ...it, completed: !it.completed, updatedAt: now }
          : it
      )
    );
  }

  function startEditing(item) {
    setEditingId(item.id);
    setEditingTitle(item.title);
    setEditingDescription(item.description || "");
  }

  function saveEdit(e) {
    e.preventDefault();
    const t = editingTitle.trim();
    if (!t) return;
    const now = Date.now();

    setTodos(
      todos.map((it) =>
        it.id === editingId
          ? {
              ...it,
              title: t,
              description: editingDescription.trim(),
              updatedAt: now,
            }
          : it
      )
    );

    setEditingId(null);
    setEditingTitle("");
    setEditingDescription("");
  }

  const visible = todos.filter((it) => {
    if (tab === "todo" && it.completed) return false;
    if (tab === "completed" && !it.completed) return false;
    if (search) {
      const s = search.toLowerCase();
      if (
        !(
          it.title.toLowerCase().includes(s) ||
          (it.description || "").toLowerCase().includes(s)
        )
      )
        return false;
    }
    return true;
  });

  return (
    <div className="page">
      <header className="header">
        <div className="brand">My Tasks</div>

        <nav className="nav">
          <button
            className={`nav-btn ${tab === "todo" ? "active" : ""}`}
            onClick={() => setTab("todo")}
          >
            To Do
          </button>
          <button
            className={`nav-btn ${tab === "completed" ? "active" : ""}`}
            onClick={() => setTab("completed")}
          >
            Completed
          </button>
        </nav>

        <div className="header-right">
          <input
            className="search"
            placeholder="Search…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button className="theme-btn" onClick={() => setDark(!dark)}>
            {dark ? "☀️" : "🌑"}
          </button>
        </div>
      </header>

      <main className="wrap">
        <section className="panel create">
          <h2 className="panel-title">Create Task</h2>
          <form className="form" onSubmit={addTodo}>
            <input
              className="field title"
              placeholder="Task title…"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              className="field desc"
              placeholder="Description (optional)…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <button type="submit" className="primary">
              Add Task
            </button>
          </form>
        </section>

        <section className="panel list">
          <h2 className="panel-title">
            {tab === "todo" ? "Tasks To Do" : "Completed Tasks"}
          </h2>

          {visible.length === 0 ? (
            <div className="empty">Nothing here yet.</div>
          ) : (
            <div className="grid">
              {visible.map((it) => (
                <article
                  key={it.id}
                  className={`card ${it.completed ? "done" : ""}`}
                >
                  <div className="card-left">
                    <input
                      type="checkbox"
                      checked={it.completed}
                      onChange={() => toggleComplete(it.id)}
                    />
                  </div>

                  <div className="card-body">
                    {editingId === it.id ? (
                      <form onSubmit={saveEdit} className="edit">
                        <input
                          className="field title"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                        />
                        <textarea
                          className="field desc"
                          value={editingDescription}
                          onChange={(e) => setEditingDescription(e.target.value)}
                        />
                        <div className="card-actions">
                          <button
                            className="primary small"
                            type="button"
                            onClick={saveEdit}
                          >
                            Save
                          </button>
                          <button
                            className="ghost small"
                            type="button"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <h3 className="card-title">{it.title}</h3>
                        {it.description && (
                          <p className="card-desc">{it.description}</p>
                        )}
                        <div className="meta">
                          Created {fmt(it.createdAt)} — Updated{" "}
                          {fmt(it.updatedAt)}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="card-right">
                    {editingId !== it.id && (
                      <>
                        <button
                          className="ghost small"
                          onClick={() => startEditing(it)}
                        >
                          Edit
                        </button>

                        <button
                          className="danger small"
                          onClick={() => deleteTodo(it.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
