export async function loadTaskTableComponent() {
    const response = await fetch('./html/taskTableTemplate.html');
    const template = await response.text();

    return {
        props: ['sortedTasks', 'editingTask', 'validationErrors', 'editTask', 'saveTask', 'deleteTask', 'completeTask'],
        template
    };
}