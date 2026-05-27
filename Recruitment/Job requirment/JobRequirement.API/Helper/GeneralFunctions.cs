using System.Data;
using System.Net;
using System.Net.Mail;
using System.Text;
using Microsoft.Data.SqlClient;

namespace JobRequirement.API.Helper
{
    public class GeneralFunctions
    {
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IConfiguration _configuration;

        public GeneralFunctions(IHttpContextAccessor httpContextAccessor, IConfiguration configuration)
        {
            _httpContextAccessor = httpContextAccessor;
            _configuration = configuration;
        }

        public string GetCurrentUserSessionId()
        {
            var httpContext = _httpContextAccessor?.HttpContext;
            if (httpContext == null) return "System";

            return httpContext.User?.FindFirst("sub")?.Value 
                ?? httpContext.User?.FindFirst("userId")?.Value 
                ?? "System";
        }

        #region DataTable / DataSet

        /// <summary>
        /// Executes a Stored Procedure and parses the resulting JSON wrapper into an ApiResponseModel.
        /// </summary>
        public async Task<ApiResponseModel<T>> ExecuteReaderAndParseAsync<T>(string spName, IDictionary<string, object> parameters)
        {
            try
            {
                string jsonResult = await ExecuteReaderToStringSPAsync(spName, parameters);
                if (string.IsNullOrEmpty(jsonResult))
                {
                    return new ApiResponseModel<T> { Success = false, Message = "No data returned from database", StatusCode = 500 };
                }

                // Parse the raw JSON from SQL
                var rawObj = Newtonsoft.Json.Linq.JObject.Parse(jsonResult);
                
                // Extract StatusCode and Message from SQL's wrapper
                int statusCode = rawObj.Value<int>("StatusCode");
                string message = rawObj.Value<string>("Message") ?? "Success";
                
                // Extract the actual Data part
                var dataToken = rawObj["Data"];
                T data = default;

                if (dataToken != null && dataToken.Type != Newtonsoft.Json.Linq.JTokenType.Null)
                {
                    data = dataToken.ToObject<T>();
                }

                return new ApiResponseModel<T>
                {
                    Success = statusCode >= 200 && statusCode < 300,
                    Message = message,
                    Data = data,
                    StatusCode = statusCode
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<T> { Success = false, Message = "Parsing error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<DataTable> GetDataTableFromQueryAsync(string query)
        {
            var dt = new DataTable();
            using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
            using var cmd = new SqlCommand(query, conn);
            await conn.OpenAsync();
            using var reader = await cmd.ExecuteReaderAsync();
            dt.Load(reader);
            return dt;
        }

        public async Task<DataSet> GetDataSetFromQueryAsync(string query)
        {
            var dataSet = new DataSet();
            using (var conn = new SqlConnection(DbConnectionFactory.ConnectionString))
            using (var cmd = new SqlCommand(query, conn))
            {
                await conn.OpenAsync();
                using (var adapter = new SqlDataAdapter(cmd))
                {
                    adapter.Fill(dataSet);
                }
            }
            return dataSet;
        }

        public async Task<DataSet> GetDataSetFromSPAsync(string spName)
        {
            var dataSet = new DataSet();
            using (var conn = new SqlConnection(DbConnectionFactory.ConnectionString))
            using (var cmd = new SqlCommand(spName, conn))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                await conn.OpenAsync();
                using (var adapter = new SqlDataAdapter(cmd))
                {
                    adapter.Fill(dataSet);
                }
            }
            return dataSet;
        }

        public async Task<DataSet> GetDataSetFromParamsAsync(string spName, IDictionary<string, object> parameters)
        {
            var ds = new DataSet();
            using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
            using var cmd = new SqlCommand(spName, conn);
            cmd.CommandType = CommandType.StoredProcedure;
            if (parameters != null)
            {
                foreach (var p in parameters)
                {
                    if (p.Value is DateTime dt)
                    {
                        cmd.Parameters.Add("@" + p.Key, SqlDbType.DateTime2).Value = dt;
                    }
                    else
                    {
                        cmd.Parameters.AddWithValue("@" + p.Key, p.Value ?? DBNull.Value);
                    }
                }
            }
            await conn.OpenAsync();
            using var adapter = new SqlDataAdapter(cmd);
            adapter.Fill(ds);
            return ds;
        }

        public async Task<DataTable> GetDataTableFromStoredProcAsync(string spName, IDictionary<string, object> parameters)
        {
            var dt = new DataTable();
            using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
            using var cmd = new SqlCommand(spName, conn);
            cmd.CommandType = CommandType.StoredProcedure;
            if (parameters != null)
            {
                foreach (var p in parameters)
                {
                    if (p.Value is DateTime dtm)
                        cmd.Parameters.Add("@" + p.Key, SqlDbType.DateTime2).Value = dtm;
                    else
                        cmd.Parameters.AddWithValue("@" + p.Key, p.Value ?? DBNull.Value);
                }
            }
            await conn.OpenAsync();
            using var reader = await cmd.ExecuteReaderAsync();
            dt.Load(reader);
            return dt;
        }

        public async Task<DataSet> GetDataSetFromStoredProcAsync(string spName, IDictionary<string, object> parameters)
        {
            return await GetDataSetFromParamsAsync(spName, parameters);
        }

        public List<Dictionary<string, object>> ConvertDataTableToList(DataTable dt)
        {
            var list = new List<Dictionary<string, object>>();
            foreach (DataRow row in dt.Rows)
            {
                var dict = new Dictionary<string, object>();
                foreach (DataColumn col in dt.Columns)
                {
                    dict[col.ColumnName] = row[col];
                }
                list.Add(dict);
            }
            return list;
        }

        #endregion

        #region ExecuteNonQuery

        public async Task<int> ExecuteNonQueryAsync(string query, Dictionary<string, object>? parameters = null)
        {
            using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
            using var cmd = new SqlCommand(query, conn);
            cmd.CommandType = CommandType.Text;
            if (parameters != null)
            {
                foreach (var p in parameters)
                    cmd.Parameters.AddWithValue("@" + p.Key, p.Value ?? DBNull.Value);
            }
            await conn.OpenAsync();
            return await cmd.ExecuteNonQueryAsync();
        }

        public async Task<int> ExecuteNonQuerySPAsync(string spName, Dictionary<string, object>? parameters = null)
        {
            using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
            using var cmd = new SqlCommand(spName, conn);
            cmd.CommandType = CommandType.StoredProcedure;
            if (parameters != null)
            {
                foreach (var p in parameters)
                    cmd.Parameters.AddWithValue("@" + p.Key, p.Value ?? DBNull.Value);
            }
            await conn.OpenAsync();
            return await cmd.ExecuteNonQueryAsync();
        }

        #endregion

        #region ExecuteScalar & Data Reader

        public async Task<string> ExecuteScalarToStringAsync(string query)
        {
            using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
            using var cmd = new SqlCommand(query, conn);
            await conn.OpenAsync();
            var result = await cmd.ExecuteScalarAsync();
            return result?.ToString() ?? string.Empty;
        }

        public async Task<string> ExecuteReaderToStringAsync(string query)
        {
            using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
            using var cmd = new SqlCommand(query, conn);
            cmd.CommandTimeout = 300;
            await conn.OpenAsync();
            using var reader = await cmd.ExecuteReaderAsync();
            var jsonResult = new StringBuilder();
            while (await reader.ReadAsync())
            {
                jsonResult.Append(reader.GetValue(0)?.ToString());
            }
            return jsonResult.ToString();
        }

        /// <summary>
        /// Executes a Stored Procedure and reads the resulting JSON string across multiple result sets.
        /// </summary>
        public async Task<string> ExecuteReaderToStringSPAsync(string spName, IDictionary<string, object> parameters)
        {
            using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
            using var cmd = new SqlCommand(spName, conn);
            cmd.CommandType = CommandType.StoredProcedure;
            cmd.CommandTimeout = 300;
            if (parameters != null)
            {
                foreach (var p in parameters)
                {
                    if (p.Value is DateTime dt)
                    {
                        cmd.Parameters.Add("@" + p.Key, SqlDbType.DateTime2).Value = dt;
                    }
                    else
                    {
                        cmd.Parameters.AddWithValue("@" + p.Key, p.Value ?? DBNull.Value);
                    }
                }
            }
            await conn.OpenAsync();
            using var reader = await cmd.ExecuteReaderAsync();
            var jsonResult = new StringBuilder();
            
            do {
                bool foundJsonInThisSet = false;
                while (await reader.ReadAsync())
                {
                    string val = reader.GetValue(0)?.ToString() ?? string.Empty;
                    string trimmed = val.TrimStart();
                    
                    if (trimmed.StartsWith("{") || trimmed.StartsWith("[") || foundJsonInThisSet)
                    {
                        jsonResult.Append(val);
                        foundJsonInThisSet = true;
                    }
                }
                if (foundJsonInThisSet) return jsonResult.ToString();
            } while (await reader.NextResultAsync());
            
            return jsonResult.ToString();
        }

        #endregion

        #region Email

        public async Task SendMailAsync(
            string smtpServer, string fromMail, string toMail, string? bcc,
            string subject, string body, int port, string password, bool enableSsl)
        {
            using var mail = new MailMessage();
            using var smtp = new SmtpClient(smtpServer);
            mail.From = new MailAddress(fromMail);
            mail.To.Add(toMail);
            if (!string.IsNullOrWhiteSpace(bcc)) mail.Bcc.Add(bcc);
            mail.Subject = subject;
            mail.Body = body;
            mail.IsBodyHtml = true;
            smtp.Port = port;
            smtp.Credentials = new NetworkCredential(fromMail, password);
            smtp.EnableSsl = enableSsl;
            await smtp.SendMailAsync(mail);
        }

        public async Task<bool> SendEmailAsync(string toEmail, string subject, string htmlBody)
        {
            try
            {
                var smtpSection = _configuration.GetSection("SmtpSettings");
                if (!smtpSection.Exists()) return false;
                
                using var client = new SmtpClient(smtpSection["SmtpServer"]);
                client.Port = Convert.ToInt32(smtpSection["SmtpPort"]);
                client.Credentials = new NetworkCredential(smtpSection["SenderEmail"], smtpSection["AppPassword"]);
                client.EnableSsl = Convert.ToBoolean(smtpSection["EnableSSL"]);
                
                var message = new MailMessage
                {
                    From = new MailAddress(smtpSection["SenderEmail"]!, smtpSection["SenderName"]),
                    Subject = subject, 
                    Body = htmlBody, 
                    IsBodyHtml = true
                };
                message.To.Add(toEmail);
                
                await client.SendMailAsync(message);
                return true;
            }
            catch 
            { 
                return false; 
            }
        }

        #endregion
    }
}
