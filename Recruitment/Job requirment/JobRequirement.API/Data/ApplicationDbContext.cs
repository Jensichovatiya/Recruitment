using Microsoft.EntityFrameworkCore;
using JobRequirement.API.Models;

namespace JobRequirement.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

    }
}
