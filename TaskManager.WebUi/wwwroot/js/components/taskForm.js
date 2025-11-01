let taskFormTemplate = '';

export async function loadTaskFormComponent() {
    const response = await fetch('./html/taskFormTemplate.html');
    taskFormTemplate = await response.text();

    return {
        props: ['newTask', 'validationErrors', 'addTask', 'formattedCreatedAt'],
        template: taskFormTemplate
    };
}