import { useEffect, useState } from "react";
import { MdOutlineDone } from "react-icons/md";
import { IoClose } from "react-icons/io5";
import { MdModeEditOutline } from "react-icons/md";
import { FaTrash } from "react-icons/fa6";
import { IoClipboardOutline } from "react-icons/io5";
import axios from "axios";

// Point axios to the deployed backend
axios.defaults.baseURL = "https://todos-backend-facx.onrender.com";

function App() {
  const [newTodo, setNewTodo] = useState("");
  const [todos, setTodos] = useState([]); // this state is associated with ADD TODO function
  const [editingTodo, setEditingTodo] = useState(null); // stores the _id of the todo currently being edited, or null if none
  const [editedText, setEditedText] = useState(""); // holds the updated text while the user is editing a todo

  // ADD TODO FUNCTION
  const addTodo = async (e) => {
    e.preventDefault(); // when you submit the form with e.preventDefault(), the page will not reload.
    if (!newTodo.trim()) return; // skip empty input
    try {
      // const response = await axios.post("/api/todos", { text: newTodo }); 
      // send todo to backend. axios.baseURL points to the deployed backend
      const response = await axios.post("/api/todos", { text: newTodo });
      
      setTodos([...todos, response.data]); // update todo list in state
      setNewTodo(""); // clear input after success
    } catch (error) {
      console.log("Error adding todo:", error); // log error
    }
  };

  // ADD TODO FUNCTION (COMPLETED)

  // FETCH TODOS
  const fetchTodos = async () => {
    try {
      const response = await axios.get("/api/todos"); // GET request to fetch all todos from the backend
      setTodos(response.data); // populate the todos state with the fetched data
    } catch (error) {
      console.log("Erro occurs during fetching the todos: ", error);
    }
  };

  useEffect(() => {
    fetchTodos(); // fetch todos once when the component mounts
  }, []);

  // FETCH TODOS (COMPLETED)

// Edited Todos Association:

  // sets the editing state to the selected todo so the edit input appears inline
  const startEditing = (todo) => {
    setEditingTodo(todo._id);   // mark which todo is being edited by its id
    setEditedText(todo.text);   // pre-fill the edit input with the current text
  };

  // sends the updated text to the backend and syncs the local state and to the mongodb atlas .
  const saveEdit = async (id) => {
    try {
      const response = await axios.patch(`/api/todos/${id}`, {
        text: editedText, // send only the updated text field
      });
      // replace the old todo with the updated one returned from the server
      setTodos(todos.map((todo) => (todo._id === id ? response.data : todo)));
      setEditingTodo(null); // exit editing mode
    } catch (error) {
      console.log("Error updating todo:", error);
    }
  };

// Edited Todos Association (COMPLETED)

// DELETE - CODE 
  // removes a todo from the backend and filters it out of the local state as well as delete it from mongodb-atlas.
     const deleteTodo = async (id) => {
       try {
      await axios.delete(`/api/todos/${id}`); // DELETE request to remove the todo by id
      setTodos(todos.filter((todo) => todo._id !== id)); // remove the deleted todo from state
       }   catch (error) {
       console.log("Error deleting todo:", error);
      }
     };

// DELETE - CODE (COMPLETED)

// TOGGLE-CODE

  // flips the completed status of a todo between true and false
  const toggleTodo = async (id) => {
    try {
      const todo = todos.find((t) => t._id === id); // find the target todo by id
      const response = await axios.patch(`/api/todos/${id}`, {
        completed: !todo.completed, // send the opposite of the current completed value
      });
      // update the matching todo in state with the response from the server
      setTodos(todos.map((t) => (t._id === id ? response.data : t)));
    } catch (error) {
      console.log("Error toggline todo:", error);
    }
  };

// TOGGLE-CODE (COMPLETED)


  return (
    // This is a div for full screen
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">


      {/* so this part helps to create the div of task-manager */}
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8"
      >{" "}
        {/* It helps create a card-like container or modal-style box in a UI. w-full max-w-lg makes it stretch to the available width but stop at a readable maximum, p-8 adds comfortable inner spacing, and shadow-xl gives it strong visual depth */}
        <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">
          Task Manager
        </h1>

        {/* Form to add a new todo — calls addTodo on submit */}
        <form
          onSubmit={addTodo}
          className="flex items-center gap-2 border border-gray-200 p-2 rounded-lg"
        >
          <input
            className="flex-1 outline-none px-3 py-2 text-gray-700 placeholder-gray-400"
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)} // keep newTodo state in sync with the input
            placeholder="What needs to be done?"
            required
          />
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md font-medium cursor-pointer shrink-0"
          >
            Add Task
          </button>
        </form>

        {/* rendered TODOS */}
        {/* It will shows the todos but after refresh the page it will be erased. */}

        {/* <div>
  {todos.length === 0 ? (
    <div>No todos found</div>
  ) : (
    <div>
      {todos.map((todo) => (
        <div key={todo._id}>{todo.text}</div>
      ))}
    </div>
  )}
</div>   */}

       {/* Updated : (Updated this for applying editing functionality) */}
       <div className="mt-4">
          {todos.length === 0 ? (
            <div></div> // render nothing when there are no todos
          ) : (
            <div className="flex flex-col gap-4">
              {todos.map((todo) => (
                <div key={todo._id}>
                  {/* if this todo is being edited, show the inline edit input; otherwise show the normal row */}

        {/* EDIT TODOS UI */}

                  {editingTodo === todo._id ? (
                    
                    <div className="flex items-center gap-x-3">
                      <input
                        className="flex-1 p-3 border rounded-lg border-gray-200 outline-none focus:ring-2 focus:ring-blue-300 text-gray-700 shadow-inner"
                        type="text"
                        value={editedText}
                        onChange={(e) => setEditedText(e.target.value)} // update editedText as the user types
                      />
                      <div className="flex gap-x-2">
                        {/* save button — commits the edit */}
                        <button
                          onClick={() => saveEdit(todo._id)}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 cursor-pointer"
                        >
                          <MdOutlineDone />
                        </button>
                        {/* cancel button — exits edit mode without saving */}
                        <button
                          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 cursor-pointer"
                          onClick={() => setEditingTodo(null)}
                        >
                          <IoClose />
                        </button>

                      </div>
                    </div>
                  ) : (
         // EDIT TODOS UI (COMPLETED)

         // ── VIEW MODE ──(The view mode block is the normal display part of each todo. It shows the todo text, the completed toggle, the edit button, and the delete button when the todo is not being edited.)

                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-x-4 overflow-hidden">
                          {/* circular toggle button — green when completed, outline when pending */}
                          <button
                            onClick={() => toggleTodo(todo._id)}
                            className={`flex-shrink-0 h-6 w-6 border rounded-full flex items-center justify-center ${
                              todo.completed
                                ? "bg-green-500 border-green-500"
                                : "border-gray-300 hover:border-blue-400"
                            }`}
                          >
                            {/* show the checkmark icon only when the todo is completed */}
                            {todo.completed && <MdOutlineDone />}
                          </button>
                          <span className="text-gray-800 truncate font-medium">
                            {todo.text}
                          </span>
                        </div>
                        <div className="flex gap-x-2">

                          {/* edit button — enters edit mode for this todo */}
                          <button
                            className="p-2 text-blue-500 hover:text-blue-700 rounded-lg hover:bg-blue-50 duration-200"
                            onClick={() => startEditing(todo)}
                          >
                            <MdModeEditOutline />
                          </button>

                          {/* delete button — permanently removes the todo */}

                          <button
                            onClick={() => deleteTodo(todo._id)}
                            className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 duration-200"
                          >
                            <FaTrash />
                          </button>
                          
                        </div>
                      </div>
                    </div>
                  )}

    {/* VIEW - MODE (ENDS) */}

                </div>
              ))}
            </div>
          )}
        </div>


      </div>  {/* task manager last div */}


    </div>
  );
}

export default App;