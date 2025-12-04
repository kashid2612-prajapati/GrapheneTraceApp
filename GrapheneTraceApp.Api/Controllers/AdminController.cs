using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using GrapheneTraceApp.Api.Data;
using GrapheneTraceApp.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GrapheneTraceApp.Api.Controllers
{
    [Authorize(Roles = "Admin")]  // Ensure this matches your DB role casing (e.g., "admin" lowercase)
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminController(ApplicationDbContext context)
        {
            _context = context;
        }

        // POST: api/admin/user - Create a new user
        [HttpPost("user")]
        public async System.Threading.Tasks.Task<IActionResult> CreateUser([FromBody] CreateUserRequest request)
        {
            try
            {
                // Validation
                if (string.IsNullOrEmpty(request.Name) || string.IsNullOrEmpty(request.Email) || string.IsNullOrEmpty(request.Password) || string.IsNullOrEmpty(request.Role))
                {
                    return BadRequest("All fields are required.");
                }

                // Check if email already exists
                if (await _context.Users.AnyAsync(u => u.Email == request.Email))
                {
                    return BadRequest("User with this email already exists.");
                }

                // Create user in Users table
                var user = new User
                {
                    Name = request.Name,
                    Email = request.Email,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                    Role = request.Role
                };
                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                // If role is patient, create Patient entry and allocate CSVs
                if (request.Role == "patient")
                {
                    var patient = new Patient { UserID = user.UserID, Gender = request.Gender ?? "N/A", Name = request.Name, Email = request.Email };
                    _context.Patients.Add(patient);
                    await _context.SaveChangesAsync();

                    // Allocate CSVs
                    await AllocateCsvsToPatient(patient.PatientID, 3);
                }
                // If role is clinician, create Clinician entry
                else if (request.Role == "clinician")
                {
                    var clinician = new Clinician { UserID = user.UserID, Gender = request.Gender ?? "N/A", Name = request.Name, Email = request.Email };
                    _context.Clinicians.Add(clinician);
                    await _context.SaveChangesAsync();
                }
                // For admin, no additional table needed

                return Ok("User created successfully.");
            }
            catch (System.Exception ex)
            {
                Console.WriteLine($"Error creating user: {ex.Message}");
                return StatusCode(500, $"Internal server error while creating user: {ex.Message}");
            }
        }

        // Helper to allocate CSVs (copied from PatientController)
        private async System.Threading.Tasks.Task AllocateCsvsToPatient(int patientId, int count)
        {
            try
            {
                string csvFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "csvs");
                if (!Directory.Exists(csvFolder))
                {
                    Directory.CreateDirectory(csvFolder);
                    Console.WriteLine("AllocateCsvsToPatient: CSV folder created. No files to allocate.");
                    return;
                }

                var allCsvFiles = Directory.GetFiles(csvFolder, "*.csv");
                if (allCsvFiles.Length == 0)
                {
                    Console.WriteLine("AllocateCsvsToPatient: No CSV files found in folder. Skipping allocation.");
                    return;
                }

                // Get already allocated CSV file names
                var allocatedCsvNames = await _context.PatientDatas
                    .Select(pd => pd.FileName)
                    .ToListAsync();

                // Find unallocated CSV files
                var availableCsvFiles = allCsvFiles
                    .Where(file => !allocatedCsvNames.Contains(Path.GetFileName(file)))
                    .ToList();

                if (availableCsvFiles.Count == 0)
                {
                    Console.WriteLine("AllocateCsvsToPatient: No unallocated CSV files available. Skipping allocation.");
                    return;
                }

                // Allocate up to 'count' unique CSVs
                var csvsToAllocate = availableCsvFiles.Take(count).ToList();
                var allocatedCount = 0;
                foreach (var file in csvsToAllocate)
                {
                    var patientData = new PatientData
                    {
                        PatientID = patientId,
                        FileName = Path.GetFileName(file),
                        FilePath = file,
                        UploadedAt = DateTime.Now
                    };
                    _context.PatientDatas.Add(patientData);
                    allocatedCount++;
                }
                await _context.SaveChangesAsync();
                Console.WriteLine($"AllocateCsvsToPatient: Allocated {allocatedCount} unique CSVs to patient {patientId}: {string.Join(", ", csvsToAllocate.Select(Path.GetFileName))}");
            }
            catch (System.Exception ex)
            {
                Console.WriteLine($"AllocateCsvsToPatient: Error allocating CSVs to patient {patientId}: {ex.Message}");
            }
        }

        // GET: api/admin/users
        [HttpGet("users")]
        public IActionResult GetAllUsers()
        {
            try
            {
                var users = _context.Users
                    .Select(u => new
                    {
                        userId = u.UserID,
                        name = u.Name,
                        email = u.Email,
                        role = u.Role
                    })
                    .ToList();

                return Ok(users);
            }
            catch (System.Exception ex)
            {
                Console.WriteLine($"Error fetching users: {ex.Message}");
                return StatusCode(500, "Internal server error while fetching users.");
            }
        }

        // GET: api/admin/patients
        [HttpGet("patients")]
        public IActionResult GetPatients()
        {
            try
            {
                var patients = _context.Patients
                    .Include(p => p.User)
                    .Select(p => new
                    {
                        patientId = p.PatientID,
                        gender = p.Gender,
                        name = p.User != null ? p.User.Name : "N/A",
                        email = p.User != null ? p.User.Email : "N/A"
                    })
                    .ToList();

                return Ok(patients);
            }
            catch (System.Exception ex)
            {
                Console.WriteLine($"Error fetching patients: {ex.Message}");
                return StatusCode(500, "Internal server error while fetching patients.");
            }
        }

        // GET: api/admin/clinicians
        [HttpGet("clinicians")]
        public IActionResult GetClinicians()
        {
            try
            {
                var clinicians = _context.Clinicians
                    .Include(c => c.User)
                    .Select(c => new
                    {
                        clinicianId = c.ClinicianID,
                        gender = c.Gender,
                        name = c.User != null ? c.User.Name : "N/A",
                        email = c.User != null ? c.User.Email : "N/A"
                    })
                    .ToList();

                return Ok(clinicians);
            }
            catch (System.Exception ex)
            {
                Console.WriteLine($"Error fetching clinicians: {ex.Message}");
                return StatusCode(500, "Internal server error while fetching clinicians.");
            }
        }

        // PUT: api/admin/user/{userId}
        [HttpPut("user/{userId}")]
        public async System.Threading.Tasks.Task<IActionResult> UpdateUser(int userId, [FromBody] User updatedUser)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                    return NotFound("User not found.");

                user.Name = updatedUser.Name;
                user.Email = updatedUser.Email;
                user.Role = updatedUser.Role;

                await _context.SaveChangesAsync();

                return Ok("User updated successfully.");
            }
            catch (System.Exception ex)
            {
                Console.WriteLine($"Error updating user {userId}: {ex.Message}");
                return StatusCode(500, "Internal server error while updating user.");
            }
        }

        // POST: api/admin/allocate
        [HttpPost("allocate")]
        public async System.Threading.Tasks.Task<IActionResult> AllocatePatient([FromBody] AllocationRequest request)
        {
            try
            {
                // Validation: Check if PatientID and ClinicianID are provided
                if (request.PatientID <= 0 || request.ClinicianID <= 0)
                {
                    return BadRequest("Invalid PatientID or ClinicianID.");
                }

                // Validation: Check if patient exists
                var patient = await _context.Patients.FindAsync(request.PatientID);
                if (patient == null)
                {
                    return NotFound("Patient not found.");
                }

                // Validation: Check if clinician exists
                var clinician = await _context.Clinicians.FindAsync(request.ClinicianID);
                if (clinician == null)
                {
                    return NotFound("Clinician not found.");
                }

                // Validation: Check for existing allocation (prevent duplicates)
                var existingAllocation = await _context.Allocations
                    .FirstOrDefaultAsync(a => a.PatientID == request.PatientID);
                if (existingAllocation != null)
                {
                    return BadRequest("Patient is already allocated to a clinician.");
                }

                // Create and save allocation
                var allocation = new Allocation
                {
                    ClinicianID = request.ClinicianID,
                    PatientID = request.PatientID
                };
                _context.Allocations.Add(allocation);
                await _context.SaveChangesAsync();

                return Ok("Patient allocated successfully.");
            }
            catch (System.Exception ex)
            {
                Console.WriteLine($"Error allocating patient: {ex.Message}");
                return StatusCode(500, $"Internal server error while allocating patient: {ex.Message}");
            }
        }

        // DELETE: api/admin/user/{userId}
        [HttpDelete("user/{userId}")]
        public async System.Threading.Tasks.Task<IActionResult> DeleteUser(int userId)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                    return NotFound("User not found.");

                // Free up allocated CSVs by deleting PatientData entries for the patient
                var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserID == userId);
                if (patient != null)
                {
                    var allocatedCsvs = await _context.PatientDatas
                        .Where(pd => pd.PatientID == patient.PatientID)
                        .ToListAsync();
                    _context.PatientDatas.RemoveRange(allocatedCsvs);
                    await _context.SaveChangesAsync();
                    Console.WriteLine($"Freed up {allocatedCsvs.Count} CSVs for patient {patient.PatientID}");
                }

                _context.Users.Remove(user);
                await _context.SaveChangesAsync();

                return Ok("User deleted. Allocated CSVs are now available for new patients.");
            }
            catch (System.Exception ex)
            {
                Console.WriteLine($"Error deleting user {userId}: {ex.Message}");
                return StatusCode(500, "Internal server error while deleting user.");
            }
        }

        // GET: api/admin/history/{patientId}
        [HttpGet("history/{patientId}")]
        public IActionResult GetPatientHistory(int patientId)
        {
            try
            {
                var history = _context.History
                    .Include(h => h.Measurement)  // Added: Include Measurement to populate the data
                    .Where(h => h.PatientID == patientId)
                    .OrderByDescending(h => h.SnapshotAt)  // Added: Order by snapshot time
                    .Select(h => new  // Fixed: Use camelCase aliases to match frontend expectations
                    {
                        historyID = h.HistoryID,
                        snapshotAt = h.SnapshotAt,
                        measurement = h.Measurement != null ? new
                        {
                            peakPressure = h.Measurement.PeakPressure,
                            contactArea = h.Measurement.ContactArea,
                            lowPressure = h.Measurement.LowPressure,
                            avgPressure = h.Measurement.AvgPressure,
                            frameData = h.Measurement.FrameData,
                            heatmapData = h.Measurement.HeatmapData
                        } : null
                    })
                    .ToList();

                return Ok(history);
            }
            catch (System.Exception ex)
            {
                Console.WriteLine($"Error fetching history for patient {patientId}: {ex.Message}");
                return StatusCode(500, "Internal server error while fetching history.");
            }
        }
    }

    public class AllocationRequest
    {
        public int ClinicianID { get; set; }
        public int PatientID { get; set; }
    }

    public class CreateUserRequest
    {
        public string Name { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public string Role { get; set; }
        public string Gender { get; set; }  // Optional, used for patient/clinician
    }
}