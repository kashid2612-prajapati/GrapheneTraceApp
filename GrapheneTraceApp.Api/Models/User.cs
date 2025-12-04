using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GrapheneTraceApp.Api.Models
{
    public class User
    {
        [Key]
        public int UserID { get; set; }

        [Required]
        [EmailAddress]
        public string Email { get; set; }


        [Required]
        public string PasswordHash { get; set; }  // Hashed password

        [Required]
        public string Role { get; set; }  // "Patient", "Clinician", "Admin"

        [Required]
        public string Name { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public bool IsActive { get; set; } = true;

        // Navigation properties (for related entities)
        public Patient? Patient { get; set; }
        public Clinician? Clinician { get; set; }
        public Admin? Admin { get; set; }
        public Setting? Setting { get; set; }
    }
}