using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GrapheneTraceApp.Api.Models
{
    public class Clinician
    {
        [Key]
        public int ClinicianID { get; set; }

        [Required]
        [ForeignKey("User")]
        public int UserID { get; set; }

        // These fields are often included for quick access but could be removed 
        // if they strictly exist on the User table. We'll keep them as they were.
        public string Name { get; set; }
        public string Email { get; set; }

        // --- ADDED ---
        // This column will be added to the Clinicians table.
        // The data will be supplied from the Users table upon creation/update.
        public string? Gender { get; set; }
        // --- END ADDED ---

        // --- REMOVED: LicenseNumber, HospitalName, and Specialization ---

        // Navigation properties
        // The 'User' object will contain the original Gender field from the Users table.
        public User User { get; set; }
        public ICollection<Allocation> Allocations { get; set; } = new List<Allocation>();
    }
}