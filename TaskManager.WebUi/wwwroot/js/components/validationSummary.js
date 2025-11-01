export async function loadValidationSummaryComponent() {
    const response = await fetch('./html/validationSummaryTemplate.html');
    const template = await response.text();

    return {
        props: ['errors'],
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
        },
        template
    };
}