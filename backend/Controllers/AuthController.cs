using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MiniGo.Api.Data;
using MiniGo.Api.DTOs;
using MiniGo.Api.Models;

namespace MiniGo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(MiniGoDbContext db) : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == req.Email && u.IsActive);
        if (user == null)
            return Unauthorized(new { message = "Email không tồn tại hoặc tài khoản bị khóa." });

        var validHashes = new[]
        {
            $"HASH_{req.Password}",
            $"HASH_DEMO_{req.Password}",
            $"HASH_ADMIN_{req.Password}",
            $"HASH_SHIPPER_{req.Password}"
        };
        if (!validHashes.Contains(user.PasswordHash))
            return Unauthorized(new { message = "Mật khẩu không chính xác." });

        var addresses = await db.UserAddresses.Where(a => a.UserId == user.UserId).ToListAsync();
        return Ok(new
        {
            user.UserId,
            user.FullName,
            user.Email,
            user.Phone,
            user.Role,
            addresses
        });
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        if (await db.Users.AnyAsync(u => u.Email == req.Email))
            return BadRequest(new { message = "Email đã được sử dụng." });

        var user = new User
        {
            FullName = req.FullName,
            Email = req.Email,
            Phone = req.Phone,
            PasswordHash = $"HASH_{req.Password}",
            Role = "Customer"
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        return Ok(new { user.UserId, user.FullName, user.Email, user.Phone, user.Role });
    }

    [HttpGet("{userId:int}/addresses")]
    public async Task<IActionResult> GetAddresses(int userId)
    {
        var list = await db.UserAddresses.Where(a => a.UserId == userId).ToListAsync();
        return Ok(list);
    }
}
