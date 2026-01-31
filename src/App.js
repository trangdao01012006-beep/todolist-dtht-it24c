import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const [todos, setTodos] = useState(() => {
  const saved = localStorage.getItem("todos");
  return saved ? JSON.parse(saved) : [];
});

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [dialog, setDialog] = useState(null); // create-update-delete
  const [selectedTodo, setSelectedTodo] = useState(null);

  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const inputRef = useRef(null);

  /*LOCAL STORAGE*/
  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("todos"));
    if (data) setTodos(data);
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  /*FILTER + SEARCH*/
  const filteredTodos = todos
    .filter(t => {
      if (filter === "done") return t.done;
      if (filter === "progress") return !t.done;
      return true;
    })
    .filter(t =>
      t.text.toLowerCase().includes(search.toLowerCase())
    );

  /*HANDLERS*/
  const toggleTodo = id => {
    setTodos(todos.map(t =>
      t.id === id ? { ...t, done: !t.done } : t
    ));
  };

  const createTodo = () => {
    if (!value.trim()) {
      setError(true);
      return;
    }
    setTodos([...todos, { id: Date.now(), text: value, done: false }]);
    closeDialog();
  };

  const updateTodo = () => {
    if (!value.trim()) {
      setError(true);
      return;
    }
    if (value === selectedTodo.text) {
      closeDialog();
      return;
    }
    setTodos(todos.map(t =>
      t.id === selectedTodo.id ? { ...t, text: value } : t
    ));
    closeDialog();
  };

  const deleteTodo = () => {
    setTodos(todos.filter(t => t.id !== selectedTodo.id));
    closeDialog();
  };

  const openDialog = (type, todo = null) => {
    setDialog(type);
    setSelectedTodo(todo);
    setValue(todo ? todo.text : "");
    setError(false);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const closeDialog = () => {
    setDialog(null);
    setSelectedTodo(null);
    setValue("");
    setError(false);
  };

  return (
    <div className="container">
      <h1 className="title">TODO</h1>

      {/* SEARCH + CREATE */}
      <div className="top">
        <input
          placeholder="Input search key"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button className="btn primary" onClick={() => openDialog("create")}>
          Create
        </button>
      </div>

      {/* FILTER */}
      <div className="filters">
        <button className={filter==="all"?"active":""} onClick={()=>setFilter("all")}>All</button>
        <button className={filter==="done"?"active":""} onClick={()=>setFilter("done")}>Done</button>
        <button className={filter==="progress"?"active":""} onClick={()=>setFilter("progress")}>In-progress</button>
      </div>

      {/* LIST */}
      {filteredTodos.length === 0 && <p className="empty">No search found</p>}

      <ul className="list">
        {filteredTodos.map(todo => (
          <li key={todo.id} className={todo.done ? "done" : ""}>
            <span onClick={() => toggleTodo(todo.id)}>{todo.text}</span>
            <div className="actions">
              <button className="btn danger" onClick={() => openDialog("delete", todo)}>🗑</button>
              <button className="btn info" onClick={() => openDialog("update", todo)}>✏</button>
            </div>
          </li>
        ))}
      </ul>

      {/* DIALOG */}
      {dialog && (
        <div className="overlay">
          <div className="dialog">
            {dialog !== "delete" && (
              <>
                <input
                  ref={inputRef}
                  value={value}
                  className={error ? "error" : ""}
                  onChange={e => { setValue(e.target.value); setError(false); }}
                />
                {error && <p className="error-text">Input is required</p>}
              </>
            )}

            <div className="dialog-actions">
              {dialog === "create" && <button onClick={createTodo}>Create</button>}
              {dialog === "update" && <button onClick={updateTodo}>Save</button>}
              {dialog === "delete" && <button onClick={deleteTodo}>Delete</button>}
              <button onClick={closeDialog}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;