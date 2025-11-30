'use client';

import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:5000/todos';

export default function Home() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState(null); // null = create mode, id = edit mode
  const [error, setError] = useState('');

  // Fetch all todos on page load
  useEffect(() => {
    fetchTodos();
  }, []);

  async function fetchTodos() {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      const data = await res.json();
      setTodos(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch todos');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      const body = JSON.stringify({
        title,
        description,
      });

      let res;

      if (editingId === null) {
        // Create new todo
        res = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body,
        });
      } else {
        // Update existing todo
        res = await fetch(`${API_URL}/${editingId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body,
        });
      }

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Request failed');
      }

      // Refresh list
      await fetchTodos();

      // Reset form
      setTitle('');
      setDescription('');
      setEditingId(null);
    } catch (err) {
      console.error(err);
      setError('Failed to save todo');
    }
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setTitle(todo.title);
    setDescription(todo.description || '');
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setError('')
  }

  async function toggleComplete(todo) {
    try {
      const res = await fetch(`${API_URL}/${todo.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          completed: !todo.completed,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Request failed');
      }

      await fetchTodos();
    } catch (err) {
      console.error(err);
      setError('Failed to update todo');
    }
  }

  async function deleteTodo(id) {
    if (!window.confirm('Are you sure you want to delete this todo?')) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Request failed');
      }

      await fetchTodos();
    } catch (err) {
      console.error(err);
      setError('Failed to delete todo');
    }
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        padding: '2rem',
        fontFamily: 'sans-serif',
        background: '#f4f4f4',
      }}
    >
      <h1 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        NestJS + Next.js Todo App
      </h1>

      <div
        style={{
          maxWidth: '800px',
          margin: '0 auto',
          background: '#fff',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      >
        {/* Form */}
        <h2>{editingId === null ? 'Add New Todo' : 'Edit Todo'}</h2>
        {error && (
          <p style={{ color: 'red', marginBottom: '0.5rem' }}>{error}</p>
        )}

        <form onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label>
              Title:{' '}
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: '4px',
                  border: '1px solid #ccc',
                }}
                placeholder="Enter todo title"
              />
            </label>
          </div>

          <div style={{ marginBottom: '0.75rem' }}>
            <label>
              Description:{' '}
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: '4px',
                  border: '1px solid #ccc',
                  minHeight: '60px',
                }}
                placeholder="Optional description"
              />
            </label>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="submit"
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                border: 'none',
                background: '#0070f3',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              {editingId === null ? 'Add Todo' : 'Update Todo'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={cancelEdit}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  border: 'none',
                  background: '#777',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* List */}
        <h2>Todo List</h2>

        {loading ? (
          <p>Loading todos...</p>
        ) : todos.length === 0 ? (
          <p>No todos yet. Add one above.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {todos.map((todo) => (
              <li
                key={todo.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.75rem',
                  marginBottom: '0.5rem',
                  borderRadius: '4px',
                  background: '#fafafa',
                  border: '1px solid #eee',
                }}
              >
                <div>
                  <div
                    style={{
                      fontWeight: 'bold',
                      textDecoration: todo.completed
                        ? 'line-through'
                        : 'none',
                    }}
                  >
                    {todo.title}
                  </div>
                  {todo.description && (
                    <div style={{ fontSize: '0.9rem', color: '#555' }}>
                      {todo.description}
                    </div>
                  )}
                  <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                    Status:{' '}
                    <span
                      style={{
                        color: todo.completed ? 'green' : 'orange',
                        fontWeight: 'bold',
                      }}
                    >
                      {todo.completed ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => toggleComplete(todo)}
                    style={{
                      padding: '0.3rem 0.7rem',
                      borderRadius: '4px',
                      border: 'none',
                      background: '#0f9d58',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                    }}
                  >
                    {todo.completed ? 'Mark Pending' : 'Mark Done'}
                  </button>

                  <button
                    onClick={() => startEdit(todo)}
                    style={{
                      padding: '0.3rem 0.7rem',
                      borderRadius: '4px',
                      border: 'none',
                      background: '#f4b400',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                    }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteTodo(todo.id)}
                    style={{
                      padding: '0.3rem 0.7rem',
                      borderRadius: '4px',
                      border: 'none',
                      background: '#db4437',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                    }}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
