using System;
using System.Data;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using candidate.API.Helper;
using candidate.API.Interface;
using candidate.API.Models;

namespace candidate.API.Services
{
    public class AdminService : IAdminService
    {
        private readonly IConfiguration _configuration;
        private readonly GeneralFunctions _generalFunctions;

        public AdminService(IConfiguration configuration, GeneralFunctions generalFunctions)
        {
            _configuration = configuration;
            _generalFunctions = generalFunctions;
        }

        public async Task<ApiResponseModel<AdminLoginResponseDto>> LoginAsync(AdminLoginDto loginDto)
        {
            try
            {
                // Retrieve the user from DB
                string query = "SELECT AdminID, Username, PasswordHash, PasswordSalt, Email, Role, IsActive FROM Tracket_AdminUsers WHERE Username = @Username";
                
                var ds = await _generalFunctions.GetDataSetFromQueryAsync(query.Replace("@Username", $"'{loginDto.Username.Replace("'", "''")}'"));
                
                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<AdminLoginResponseDto>
                    {
                        Success = false,
                        Message = "Invalid username or password.",
                        StatusCode = 401
                    };
                }

                var row = ds.Tables[0].Rows[0];
                bool isActive = Convert.ToBoolean(row["IsActive"]);

                if (!isActive)
                {
                    return new ApiResponseModel<AdminLoginResponseDto>
                    {
                        Success = false,
                        Message = "This admin account is inactive.",
                        StatusCode = 403
                    };
                }

                string dbHash = row["PasswordHash"].ToString() ?? "";
                string dbSalt = row["PasswordSalt"].ToString() ?? "";
                string email = row["Email"].ToString() ?? "";
                string role = row["Role"].ToString() ?? "Admin";

                // Verify the clear text password
                if (!PasswordHasher.VerifyPassword(loginDto.Password, dbSalt, dbHash))
                {
                    return new ApiResponseModel<AdminLoginResponseDto>
                    {
                        Success = false,
                        Message = "Invalid username or password.",
                        StatusCode = 401
                    };
                }

                // Generate JWT Token
                var jwtSection = _configuration.GetSection("Jwt");
                string secret = jwtSection["Secret"] ?? "SuperSecretKeyForJWTAuthenticationEnterpriseLevelSecret123!";
                string issuer = jwtSection["Issuer"] ?? "TutorAPI";
                string audience = jwtSection["Audience"] ?? "TutorAdminPanel";
                int expiryMinutes = Convert.ToInt32(jwtSection["ExpiryInMinutes"] ?? "60");

                var tokenHandler = new JwtSecurityTokenHandler();
                var key = Encoding.ASCII.GetBytes(secret);

                var tokenDescriptor = new SecurityTokenDescriptor
                {
                    Subject = new ClaimsIdentity(new[]
                    {
                        new Claim(ClaimTypes.NameIdentifier, row["AdminID"].ToString() ?? ""),
                        new Claim(ClaimTypes.Name, loginDto.Username),
                        new Claim(ClaimTypes.Email, email),
                        new Claim(ClaimTypes.Role, role)
                    }),
                    Expires = DateTime.UtcNow.AddMinutes(expiryMinutes),
                    Issuer = issuer,
                    Audience = audience,
                    SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
                };

                var token = tokenHandler.CreateToken(tokenDescriptor);
                var tokenString = tokenHandler.WriteToken(token);

                return new ApiResponseModel<AdminLoginResponseDto>
                {
                    Success = true,
                    Message = "Login successful",
                    StatusCode = 200,
                    Data = new AdminLoginResponseDto
                    {
                        Token = tokenString,
                        Username = loginDto.Username,
                        Email = email,
                        Role = role,
                        ExpiresInMinutes = expiryMinutes
                    }
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AdminLoginResponseDto>
                {
                    Success = false,
                    Message = "An error occurred during authentication.",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }
    }
}
