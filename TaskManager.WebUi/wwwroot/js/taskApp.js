async function loadComponent(path, props, extraOptions = {}) {
    const response = await fetch(path);
    const template = await response.text();

    return {
        props,
        template,
        ...extraOptions
    };
}

async function initApp() {
    const [TaskForm, TaskTable, ValidationSummary] = await Promise.all([
        loadComponent('./html/taskFormTemplate.html', ['newTask', 'validationErrors', 'addTask', 'formattedCreatedAt']),
        loadComponent('./html/taskTableTemplate.html', ['sortedTasks', 'editingTask', 'validationErrors', 'editTask', 'saveTask', 'deleteTask', 'completeTask']),
        loadComponent('./html/validationSummaryTemplate.html', ['errors'], {
            computed: {
                hasErrors() {
                    return Object.keys(this.errors).length > 0;
                }
            },
            methods: {
                formatField(field) {
                    const labels = {
                        Title: 'Título',
                        Description: 'Descrição',
                        CreatedAt: 'Data de criação',
                        CompletedAt: 'Data de conclusão',
                        Id: 'Identificador'
                    };
                    return labels[field] || field;
                }
            }
        })
    ]);

    const app = Vue.createApp({
        data() {
            return {
                newTask: {
                    title: '',
                    description: '',
                    isCompleted: false,
                    createdAt: new Date().toISOString(),
                    completedAt: null
                },
                tasks: [],
                editingTask: null,
                filter: 'all',
                validationErrors: {}
            };
        },
        computed: {
            filteredTasks() {
                if (this.filter === 'completed') return this.tasks.filter(t => t.isCompleted);
                if (this.filter === 'pending') return this.tasks.filter(t => !t.isCompleted);
                return this.tasks;
            },
            sortedTasks() {
                return this.filteredTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            },
            formattedCreatedAt() {
                const date = new Date(this.newTask.createdAt);
                return date.toLocaleDateString('pt-BR');
            }
        },
        methods: {
            apiUrl(path) {
                const isAzure = window.location.hostname.includes("azurewebsites.net");
                const base = isAzure
                    ? "https://taskmanager-api-a5h9fhemekctamdw.brazilsouth-01.azurewebsites.net"
                    : window.location.port === "5001"
                        ? "http://localhost:5000"
                        : "https://localhost:7112";

                return base + path;
            },
            async fetchTasks() {
                const res = await fetch(this.apiUrl("/api/task"));
                this.tasks = await res.json();
            },
            async addTask() {
                if (!this.newTask.title.trim()) return;

                const response = await fetch(this.apiUrl("/api/task"), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(this.newTask)
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    this.validationErrors = errorData.errors || {};

                    setTimeout(() => {
                        this.validationErrors = {};
                    }, 3000);

                    return;
                }

                this.newTask = {
                    title: '',
                    description: '',
                    isCompleted: false,
                    createdAt: new Date().toISOString(),
                    completedAt: null
                };
                this.validationErrors = {};
                this.fetchTasks();
            },
            editTask(task) {
                this.editingTask = { ...task };
                this.validationErrors = {};
            },
            async saveTask() {
                await fetch(this.apiUrl(`/api/task/${this.editingTask.id}`), {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(this.editingTask)
                });

                this.editingTask = null;
                this.fetchTasks();
            },
            async deleteTask(id) {
                await fetch(this.apiUrl(`/api/task/${id}`), { method: 'DELETE' });
                this.fetchTasks();
            },
            async completeTask(task) {
                const updatedTask = {
                    ...task,
                    isCompleted: !task.isCompleted,
                    completedAt: !task.isCompleted ? new Date().toISOString() : null
                };

                await fetch(this.apiUrl(`/api/task/${task.id}`), {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedTask)
                });

                this.fetchTasks();
            }
        },
        mounted() {
            this.fetchTasks();
        }
    });

    app.component('task-form', TaskForm);
    app.component('task-table', TaskTable);
    app.component('validation-summary', ValidationSummary);

    app.mount('#app');
}

initApp();