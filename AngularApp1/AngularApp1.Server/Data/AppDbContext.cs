using AngularApp1.Server.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

namespace AngularApp1.Server.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Note> Notes => Set<Note>();
        public DbSet<NoteAttachment> NoteAttachments => Set<NoteAttachment>();
        public DbSet<TodoTask> TodoTasks => Set<TodoTask>();
    }
}