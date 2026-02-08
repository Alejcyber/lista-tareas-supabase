'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase/client'

interface Todo {
  id: number
  created_at: string
  title: string
  is_complete: boolean
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [newTodo, setNewTodo] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTodos()
  }, [])

  const fetchTodos = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('tareas')
        .select('*')
        .order('id', { ascending: true })

      if (error) throw error
      setTodos(data || [])
    } catch (error) {
      console.error('Error fetching todos:', error)
    } finally {
      setLoading(false)
    }
  }

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTodo.trim()) return

    try {
      const { data, error } = await supabase
        .from('tareas')
        .insert([{ title: newTodo, is_complete: false }])
        .select()

      if (error) throw error
      setTodos([...todos, ...data])
      setNewTodo('')
    } catch (error) {
      console.error('Error adding todo:', error)
    }
  }

  const toggleTodo = async (id: number, is_complete: boolean) => {
    try {
      const { error } = await supabase
        .from('tareas')
        .update({ is_complete: !is_complete })
        .eq('id', id)

      if (error) throw error
      setTodos(todos.map(todo =>
        todo.id === id ? { ...todo, is_complete: !is_complete } : todo
      ))
    } catch (error) {
      console.error('Error toggling todo:', error)
    }
  }

  const deleteTodo = async (id: number) => {
    try {
      const { error } = await supabase
        .from('tareas')
        .delete()
        .eq('id', id)

      if (error) throw error
      setTodos(todos.filter(todo => todo.id !== id))
    } catch (error) {
      console.error('Error deleting todo:', error)
    }
  }

  return (
    <main className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-700">
        <div className="p-6 bg-gradient-to-r from-purple-600 to-blue-600">
          <h1 className="text-3xl font-bold text-white text-center">Mis Tareas</h1>
          <p className="text-blue-100 text-center text-sm mt-1">Organiza tu día con facilidad</p>
        </div>

        <div className="p-6">
          <form onSubmit={addTodo} className="mb-6 relative">
            <input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="Agregar nueva tarea..."
              className="w-full pl-4 pr-12 py-3 bg-gray-700 border-none rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all"
            />
            <button
              type="submit"
              disabled={!newTodo.trim()}
              className="absolute right-2 top-2 bottom-2 aspect-square bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-md flex items-center justify-center transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </button>
          </form>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
            </div>
          ) : (
            <ul className="space-y-3">
              {todos.length === 0 ? (
                <li className="text-center text-gray-500 py-8 italic">No hay tareas pendientes. ¡Agrega una!</li>
              ) : (
                todos.map((todo) => (
                  <li
                    key={todo.id}
                    className={`group flex items-center justify-between p-3 rounded-lg border border-gray-700 bg-gray-750 hover:bg-gray-700 transition-all ${todo.is_complete ? 'opacity-60' : ''}`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <button
                        onClick={() => toggleTodo(todo.id, todo.is_complete)}
                        className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${todo.is_complete
                            ? 'bg-green-500 border-green-500'
                            : 'border-gray-500 hover:border-purple-500'
                          }`}
                      >
                        {todo.is_complete && (
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="white" className="w-3.5 h-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                        )}
                      </button>
                      <span
                        className={`truncate text-lg ${todo.is_complete ? 'line-through text-gray-500' : 'text-gray-200'
                          }`}
                      >
                        {todo.title}
                      </span>
                    </div>

                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="ml-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                      aria-label="Delete todo"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      </div>
    </main>
  )
}
