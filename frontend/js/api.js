



//---------------------------------------------------------------------Global variables---------------------------------------------------------------------------------
const url = "http://localhost:3000"
const taskForm = document.getElementById("taskForm");
const toDoList = document.getElementById("toDoList");
const completedList = document.getElementById("completedList");

//---------------------------------------------------------------------General Functions---------------------------------------------------------------------------------

function resetForm() {
  taskForm.reset();

}

//---------------------------------------------------------------------General event listener (triggers)---------------------------------------------------------------------------------
window.addEventListener("DOMContentLoaded", displayTasks);

const sortBtn = document.getElementById("sortSelect");

sortBtn.addEventListener("change", displayTasks);

window.addEventListener("DOMContentLoaded", () => {
  sortBtn.value = "default";
});


//---------------------------------------------------------------------Event listener (triggers) for task---------------------------------------------------------------------------------


taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  createNewTask();
});

[toDoList, completedList].forEach(list => {
  list.addEventListener("click", (event) => {

    if (event.target.classList.contains("done")) {
       const taskId = event.target.getAttribute("data-id");
       completeTask(taskId);
    }

     if (event.target.classList.contains("notDone")) {
       const taskId = event.target.getAttribute("data-id");
       taskNotComplete(taskId);
   }
    if (event.target.classList.contains("delete")) {
       const taskId = event.target.getAttribute("data-id");
       deleteTask(taskId);
    }
    if (event.target.classList.contains("edit")) {
      const task = {
        id: event.target.getAttribute("data-id"),
        title: event.target.getAttribute("data-title"),
        description: event.target.getAttribute("data-description"),
        dueDate: new Date(event.target.getAttribute("data-due-date"))
      }


      // Group task data
      const modal = {
        titleInput: document.getElementById("editTaskName"),
        descriptionInput: document.getElementById("editTaskDescription"),
        dueDateInput: document.getElementById("editDueDate"),
        saveButton: document.getElementById("saveButton"),
      }
      console.log(task.dueDate);

      // Fill modal inputs

      modal.titleInput.value = task.title;
      modal.descriptionInput.value = task.description;
      modal.dueDateInput.value = task.dueDate.toISOString().split('T')[0];
      console.log(modal.dueDateInput.value);
      // save changes

      modal.saveButton.addEventListener("click", async () => {
        console.log("editTaskrunning");
        await editTask(task.id);
        bootstrap.Modal.getInstance(document.getElementById("editModal")).hide();
      }, { once: true });
    }

  });
});
//---------------------------------------------------------------------Task Functions---------------------------------------------------------------------------------


// Retreving and display tasks from api.js file (tasks array)
async function displayTasks() {

  const sortBy = sortBtn.value; // deuDate, dateCreated, default

  let query = "";
  if (sortBy !== "default") {
    query = `?sortBy=$(sortBy)`;
  }





try {
  const response = await fetch(`${url}/api/tasks${query}`);

  if (!response.ok) {
    throw new Error("Failed to get tasks!" + response.status);
  }

  const data = await response.json();

    function formatTask(task) {
        const li = document.createElement("li");

        li.classList.add("card", "p-3", "shadow-sm", "mt-2");
        const done = task.completed ? "text-decoration-line-through opacity-50" : ""; // Class list if task is completed or not

        li.innerHTML = `
        <div class="d-flex justify-content-between align-items-start">
             <h4 class="${done} col-11">${task.title}</h4>
            <button data-id="${task._id}" type="button" class="btn-close delete" aria-label="Delete"></button>
        </div>
        <p class="${done}">${task.description}</p>
        <p class="${done}"><strong>Due: </strong>${new Date(task.dueDate).toLocaleDateString()}</p>
        <div class="d-flex justify-content-between align-items-end">
          <div>
          ${
            task.completed ? `<button data-id="${task._id}" class="btn btn-primary shadow-sm edit notDone" type="button">Not Done</button>`
            :
            `
             <button data-bs-toggle="modal" data-bs-target="#editModal" data-id="${task._id}" data-title="${task.title}" data-description="${task.description}" data-due-date="${task.dueDate}" class="btn btn-primary shadow-sm edit" type="button">Edit</button>
             <button data-id="${task._id}" class="btn btn-primary shadow-sm done" type="button">Done</button>
            `
          }   
            </div>
               <p class="m-0 ${done}"><strong>Created on: </strong>${new Date(task.dateCreated).toLocaleDateString()}</p>
         </div>
        `;
        return li;
    }

    toDoList.innerHTML = ""; // refreshes the "To Do" column
    completedList.innerHTML = ""; // refreshes the "Completed" column

    data.forEach(task => {
        const formattedTask = formatTask(task);
        task.completed ? completedList.appendChild(formattedTask) : toDoList.appendChild(formattedTask);
    });

    resetForm();

} catch (error){
  console.error("Error:", error);
}
}


// Creating a new task
async function createNewTask() {
 

    const taskDetails = {
      title: taskForm.taskName.value.trim(),
      description: taskForm.taskDescription.value.trim(),
      dueDate: taskForm.dueDate.value
    }
    if (!taskDetails.title || !taskDetails.description || !taskDetails.dueDate) {
      return alert("All fields required!");
    }

    try {
      const response = await fetch(`${url}/api/tasks/todo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(taskDetails)
      });

      if (!response.ok) {
        throw new Error (`Failed to create task: ${response.status}`);
      }

     displayTasks();
  } catch (error) {
    
  }
  
}


// Updating the task (complete)
async function completeTask(taskId) {

  try {
    const response = await fetch(`${url}/api/tasks/complete/${taskId}`, {
      method: "PATCH",
      headers: {
        "content-Type": "application/json"
      },
      body: JSON.stringify({ completed: true })
    });

    if (!response.ok) {
      throw new Error(`Failed to complete task: $ {response.status}`);
    }

    const data = await response.json();
    console.log("Task completed:", data);
    

    displayTasks();
    
  } catch (error) {
    console.error("Error:", error);
  }  
}


// Updating the task (Not complete)
async function taskNotComplete(taskId) {

  try {
    const response = await fetch(`${url}/api/tasks/complete/${taskId}`, {
      method: "PATCH",
      headers: {
        "content-Type": "application/json"
      },
      body: JSON.stringify({ completed: false })
    });

    if (!response.ok) {
      throw new Error(`Failed to make the task not complete: $ {response.status}`);
    }

    const data = await response.json();
    console.log("Task set to 'not complete' :", data);
    

    displayTasks();
    
  } catch (error) {
    console.error("Error:", error);
  }  
}



// Delete the task
async function deleteTask(taskId) {
 try {

  const response = await fetch(`${url}/api/tasks/delete/${taskId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json"
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to delete the task: ${response.status}`);
  }

  const data = await response.json();

  console.log("Task deleted successfully!", data);

  displayTasks();
  
 } catch (error) {
  console.error("Error:", error);
 }
}




// To edit the task
async function editTask(taskId) {
  const updatedDetails = {
    title: document.getElementById("editTaskName").value.trim(),
    description:document.getElementById("editTaskDescription").value.trim(),
    dueDate:document.getElementById("editDueDate").value,
  }
  console.log(updatedDetails);
  if (!updatedDetails.title || !updatedDetails.description || !updatedDetails.dueDate) {
    return alert ("All fields required!");
  }

  try {
    const response = await fetch(`${url}/api/tasks/update/${taskId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updatedDetails)
    });

    if (!response.ok) {
      throw new Error(`Failed to edit the task: $(response.status)`);
    }

    const data = await response.json();

    console.log("Edited task:", data);

    displayTasks();
    
  } catch (error) {
    console.error("Error:", error);
  }
}




















