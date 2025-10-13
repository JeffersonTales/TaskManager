using FluentValidation;
using Microsoft.EntityFrameworkCore;
using TaskManager.Application.Validation;
using TaskManager.Infra.Data.Context;
using TaskManager.Infra.IoC;

namespace TaskManager.API
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Services.AddCors(options =>
            {
                options.AddDefaultPolicy(policy =>
                {
                    policy.AllowAnyOrigin()
                          .AllowAnyHeader()
                          .AllowAnyMethod();
                });
            });

            var dbPath = "/home/data/taskmanager_staging.db";

            // Verifica se o diretório existe
            var dbDirectory = Path.GetDirectoryName(dbPath);
            if (!Directory.Exists(dbDirectory))
            {
                Console.WriteLine($"Diretório não encontrado: {dbDirectory}");
                Directory.CreateDirectory(dbDirectory); 
            }

            // Verifica se o arquivo existe (opcional, SQLite cria se não existir)
            if (!File.Exists(dbPath))
            {
                Console.WriteLine($"Arquivo de banco não encontrado: {dbPath}");
            }

            // Registro de serviços
            builder.Services.AddControllers();
            builder.Services.AddValidatorsFromAssemblyContaining<TaskItemDtoValidator>();

            builder.Services.AddDbContext<TaskDbContext>(optionsAction: options =>
                                                                        options.UseSqlite(connectionString: $"Data Source={dbPath}",
                                                                                          sqliteOptionsAction: sqlite =>
                                                                                                               sqlite.MigrationsAssembly("TaskManager.Infra.Data")));

            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();
            builder.Services.AddInfrastructure();

            var app = builder.Build();

            try
            {
                using var scope = app.Services.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<TaskDbContext>();
                db.Database.Migrate();
            }
            catch (Exception ex)
            {
                using var scope = app.Services.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<TaskDbContext>();
                db.Database.Migrate();
                Console.WriteLine(ex.ToString());
            }

            // Pipeline de middleware
            app.UseSwagger();
            app.UseSwaggerUI();

            app.UseHttpsRedirection();
            app.UseRouting();
            app.UseCors();
            app.UseAuthorization();
            app.MapControllers();

            app.Run();
        }
    }
}