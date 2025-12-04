using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using GrapheneTraceApp.Api.Data;
using GrapheneTraceApp.Api.Models;
using System.Linq;
using System;
// Add System.Threading.Tasks for SaveChangesAsync
using System.Threading.Tasks;

namespace GrapheneTraceApp.Api.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class ProfileController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ProfileController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Model for profile update data
        public class ProfileUpdateDto
        {
            // Assuming Phone and Gender are also updated and need synchronization
            public string name { get; set; }
            public string email { get; set; }
            public string? phone { get; set; }
            public string? gender { get; set; }
        }

        // GET: api/profile/{userId} - Get user profile
        [HttpGet("{userId}")]
        public IActionResult GetUserProfile(int userId)
        {
            try
            {
                Console.WriteLine($"Fetching profile for userId: {userId}");

                var user = _context.Users.FirstOrDefault(u => u.UserID == userId);
                if (user == null)
                {
                    Console.WriteLine($"User not found for userId: {userId}");
                    return NotFound("User not found.");
                }
                Console.WriteLine($"User found: Role = {user.Role}");

                // Return profile from User table (assuming User model now contains all fields)
                var profile = new
                {
                    name = user.Name,
                    email = user.Email,
                    // Assuming Phone and Gender are also in User model for full profile
                };

                Console.WriteLine("Profile found and returned");
                return Ok(profile);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in GetUserProfile: {ex.Message}");
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        // PUT: api/profile/{userId} - Update user profile
        [HttpPut("{userId}")]
        public async Task<IActionResult> UpdateUserProfile(int userId, [FromBody] ProfileUpdateDto profileData)
        {
            try
            {
                Console.WriteLine($"Updating profile for userId: {userId}");

                var user = _context.Users.FirstOrDefault(u => u.UserID == userId);
                if (user == null)
                {
                    Console.WriteLine($"User not found for userId: {userId}");
                    return NotFound("User not found.");
                }

                // 1. Update the central Users table
                user.Name = profileData.name;
                user.Email = profileData.email;

                // Commit changes to the Users table
                await _context.SaveChangesAsync();

                // 2. SYNCHRONIZE REDUNDANT DATA IN Clinicians and Patients tables

                // A. Synchronize Clinicians Table
                var clinician = _context.Clinicians.FirstOrDefault(c => c.UserID == userId);
                if (clinician != null)
                {
                    clinician.Name = profileData.name;
                    clinician.Email = profileData.email;
                    // Mark as modified if not tracked automatically
                    _context.Clinicians.Update(clinician);
                    Console.WriteLine($"Synchronized Clinician record for UserID: {userId}");
                }

                // B. Synchronize Patients Table
                var patient = _context.Patients.FirstOrDefault(p => p.UserID == userId);
                if (patient != null)
                {
                    patient.Name = profileData.name;
                    patient.Email = profileData.email;
                    // Mark as modified if not tracked automatically
                    _context.Patients.Update(patient);
                    Console.WriteLine($"Synchronized Patient record for UserID: {userId}");
                }

                // 3. Commit all pending synchronization changes
                await _context.SaveChangesAsync();

                Console.WriteLine("Profile and related tables synchronized successfully.");
                return Ok("Profile updated successfully.");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in UpdateUserProfile: {ex.Message}");
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }
    }
}