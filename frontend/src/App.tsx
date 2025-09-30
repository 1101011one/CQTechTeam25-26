// src/App.tsx

import { useState, useEffect } from 'react';
import React from 'react';
import type { Todo } from './types';
import './App.css';

const API_URL = '/api/todos';

// Extended Todo type to include section
interface TodoWithSection extends Todo {
  section: string;
}

function App() {
  const [todos, setTodos] = useState<TodoWithSection[]>([]);
  const [newTodoText, setNewTodoText] = useState<string>('');
  const [activeSection, setActiveSection] = useState<string>('all');
  const [sections, setSections] = useState<string[]>(['today', 'next7']);
  const [newSectionName, setNewSectionName] = useState<string>('');

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const response = await fetch(API_URL);
        const data: Todo[] = await response.json();
        // Add default section to existing todos
        const todosWithSection = data.map(todo => ({
          ...todo,
          section: 'today' // Default section for existing todos
        }));
        setTodos(todosWithSection);
      } catch (error) {
        console.error("Error fetching todos:", error);
      }
    };
    
    fetchTodos();
  }, []);

  const handleAddTodo = async () => {
    if (newTodoText.trim() === '') return;
    
    // Don't allow adding to 'all' section
    if (activeSection === 'all') {
      alert('Please select a specific section to add a todo');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newTodoText }),
      });
      const newTodo = await response.json();

      // Add the todo with the current active section
      const todoWithSection: TodoWithSection = {
        ...newTodo,
        section: activeSection
      };

      setTodos([...todos, todoWithSection]);
      setNewTodoText('');
    } catch (error) {
      console.error("Error adding todo:", error);
    }
  };

  const handleDeleteTodo = async (id: number) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (error) {
      console.error("Error deleting todo:", error);
    }
  };

  const handleToggleComplete = (id: number) => {
    setTodos(
      todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleAddTodo();
    }
  };

  const handleAddSection = () => {
    if (newSectionName.trim() === '') return;
    
    // Check if section already exists
    if (sections.includes(newSectionName.toLowerCase())) {
      alert('Section already exists!');
      return;
    }

    setSections([...sections, newSectionName.toLowerCase()]);
    setNewSectionName('');
  };

  const handleDeleteSection = (sectionToDelete: string) => {
    // Don't allow deleting default sections
    if (sectionToDelete === 'today' || sectionToDelete === 'next7') {
      alert('Cannot delete default sections');
      return;
    }

    // Remove the section
    setSections(sections.filter(s => s !== sectionToDelete));
    
    // Remove todos from that section
    setTodos(todos.filter(todo => todo.section !== sectionToDelete));
    
    // Switch to 'all' if we're viewing the deleted section
    if (activeSection === sectionToDelete) {
      setActiveSection('all');
    }
  };

  const handleSectionKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleAddSection();
    }
  };

  // Filter todos based on active section
  const filteredTodos = activeSection === 'all' 
    ? todos 
    : todos.filter(todo => todo.section === activeSection);

  const remainingTodos = filteredTodos.filter(todo => !todo.completed);
  const completedTodos = filteredTodos.filter(todo => todo.completed);

  // Get display name for section
  const getSectionDisplayName = (section: string) => {
    if (section === 'today') return 'Today';
    if (section === 'next7') return 'Next 7 Days';
    if (section === 'all') return 'All Tasks';
    return section.charAt(0).toUpperCase() + section.slice(1);
  };

  // Get section icon
  const getSectionIcon = (section: string) => {
    if (section === 'today') return '📅';
    if (section === 'next7') return '📆';
    if (section === 'all') return '📋';
    return '📌';
  };

  return (
    <div className="app-wrapper">
      {/* Sidebar */}
      <div className="sidebar">
        {/* Icon Column */}
        <div className="sidebar-icons">
          <button className="icon-button active" title="User Profile">
            👤
          </button>
          <button className="icon-button" title="Tasks">
            ✓
          </button>
        </div>

        {/* Menu Column */}
        <div className="sidebar-menu">
          <div className="menu-section">
            <div 
              className={`menu-item ${activeSection === 'all' ? 'active' : ''}`}
              onClick={() => setActiveSection('all')}
            >
              <span className="menu-item-icon">📋</span>
              <span>All</span>
              <span className="menu-item-count">{todos.length}</span>
            </div>
            <div 
              className={`menu-item ${activeSection === 'today' ? 'active' : ''}`}
              onClick={() => setActiveSection('today')}
            >
              <span className="menu-item-icon">📅</span>
              <span>Today</span>
              <span className="menu-item-count">
                {todos.filter(t => t.section === 'today').length}
              </span>
            </div>
            <div 
              className={`menu-item ${activeSection === 'next7' ? 'active' : ''}`}
              onClick={() => setActiveSection('next7')}
            >
              <span className="menu-item-icon">📆</span>
              <span>Next 7 Days</span>
              <span className="menu-item-count">
                {todos.filter(t => t.section === 'next7').length}
              </span>
            </div>

            {/* Custom Sections */}
            {sections.filter(s => s !== 'today' && s !== 'next7').map(section => (
              <div 
                key={section}
                className={`menu-item ${activeSection === section ? 'active' : ''}`}
                onClick={() => setActiveSection(section)}
              >
                <span className="menu-item-icon">{getSectionIcon(section)}</span>
                <span>{getSectionDisplayName(section)}</span>
                <span className="menu-item-count">
                  {todos.filter(t => t.section === section).length}
                </span>
                <button 
                  className="delete-section-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSection(section);
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Add New Section */}
          <div className="add-section-container">
            <div className="menu-section-title">Add Section</div>
            <div className="add-section-input">
              <input
                type="text"
                placeholder="New section name..."
                value={newSectionName}
                onChange={(e) => setNewSectionName(e.target.value)}
                onKeyDown={handleSectionKeyPress}
              />
              <button 
                className="add-section-btn"
                onClick={handleAddSection}
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Fixed Header */}
        <div className="header">
          <h1>{getSectionDisplayName(activeSection)}</h1>
          <div className="input-area">
            <input
              type="text"
              placeholder={
                activeSection === 'all' 
                  ? "Select a section to add todos..." 
                  : "Add a new to-do..."
              }
              value={newTodoText}
              onChange={(e) => setNewTodoText(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={activeSection === 'all'}
            />
            <button 
              onClick={handleAddTodo}
              disabled={activeSection === 'all'}
              style={{
                opacity: activeSection === 'all' ? 0.5 : 1,
                cursor: activeSection === 'all' ? 'not-allowed' : 'pointer'
              }}
            >
              Add
            </button>
          </div>
        </div>

        {/* Content Container */}
        <div className="content-container">
          <div className="todo-columns">
            {/* Task Remaining Column */}
            <div className="todo-column">
              <h2>Task Remaining</h2>
              <ul className="todo-list">
                {remainingTodos.length === 0 ? (
                  <div className="empty-state">No tasks remaining</div>
                ) : (
                  remainingTodos.map(todo => (
                    <li key={todo.id} className="todo-item">
                      <span>{todo.text}</span>
                      <div className="todo-actions">
                        <button 
                          onClick={() => handleToggleComplete(todo.id)} 
                          className="complete-btn"
                        >
                          Complete
                        </button>
                        <button 
                          onClick={() => handleDeleteTodo(todo.id)} 
                          className="delete-btn"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Task Completed Column */}
            <div className="todo-column">
              <h2>Task Completed</h2>
              <ul className="todo-list">
                {completedTodos.length === 0 ? (
                  <div className="empty-state">No completed tasks</div>
                ) : (
                  completedTodos.map(todo => (
                    <li key={todo.id} className="todo-item completed">
                      <span>{todo.text}</span>
                      <div className="todo-actions">
                        <button 
                          onClick={() => handleToggleComplete(todo.id)} 
                          className="undo-btn"
                        >
                          Undo
                        </button>
                        <button 
                          onClick={() => handleDeleteTodo(todo.id)} 
                          className="delete-btn"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;