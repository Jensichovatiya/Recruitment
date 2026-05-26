using System;
using System.Collections.Generic;
using System.Data;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;
using tutor.API.Helper;

namespace tutor.API.Services
{
    public class CertificatesService : ICertificatesService
    {
        private readonly GeneralFunctions _gf;

        public CertificatesService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<List<CertificateModel>>> GetAllCertificates(int candidateId)
        {
            try
            {
                string query = $"EXEC USP_Certificates_GetAll @CandidateID={candidateId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                    return new ApiResponseModel<List<CertificateModel>> { Success = false, Message = "No response from database", StatusCode = 500 };

                int statusCode = 200;
                string message = "Success";

                if (ds.Tables[0].Rows.Count > 0)
                {
                    var row = ds.Tables[0].Rows[0];
                    statusCode = row.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(row["ResultStatus"]) : 200;
                    message = row.Table.Columns.Contains("ResultMessage") ? row["ResultMessage"]?.ToString() ?? "Success" : "Success";
                }

                List<CertificateModel> list = new List<CertificateModel>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                    list = DataRowToObject.CreateListFromTable<CertificateModel>(ds.Tables[1]);
                
                return new ApiResponseModel<List<CertificateModel>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    Data = list,
                    StatusCode = statusCode
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CertificateModel>>
                {
                    Success = false,
                    Message = ex.Message,
                    StatusCode = 500
                };
            }
        }

        public async Task<ApiResponseModel<CertificateModel>> GetCertificateByNumber(string certificateNumber)
        {
            try
            {
                string query = $"EXEC USP_Certificates_GetByNumber @CertificateNumber=N'{certificateNumber.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<CertificateModel> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                CertificateModel? item = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                    item = DataRowToObject.CreateListFromTable<CertificateModel>(ds.Tables[1]).FirstOrDefault();
                
                return new ApiResponseModel<CertificateModel>
                {
                    Success = statusCode == 200,
                    Message = message,
                    Data = item,
                    StatusCode = statusCode
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CertificateModel>
                {
                    Success = false,
                    Message = ex.Message,
                    StatusCode = 500
                };
            }
        }
        private Dictionary<string, object> ModelToDictionary(CertificateModel model)
        {
            var allowedKeys = new HashSet<string> { "CandidateID", "CourseName", "Issuer", "TutorName", "Category", "Score", "Color" };
            var dict = new Dictionary<string, object>();
            foreach (var prop in model.GetType().GetProperties())
            {
                string name = prop.Name;
                if (name == "CertificateName") name = "CourseName";
                
                if (!allowedKeys.Contains(name)) continue;

                var value = prop.GetValue(model);
                if (name == "Score") value = value ?? 0;
                if (name == "Color") value = value ?? "#3b82f6";
                
                dict[name] = value ?? DBNull.Value;
            }
            return dict;
        }

        public async Task<ApiResponseModel<bool>> IssueCertificate(CertificateModel certificate)
        {
            try
            {
                var parameters = ModelToDictionary(certificate);
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Certificates_Issue", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        private ApiResponseModel<bool> HandleStandardResponse(DataSet ds)
        {
            if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                return new ApiResponseModel<bool> { Success = false, Message = "No response from database", StatusCode = 500 };

            var row = ds.Tables[0].Rows[0];
            int statusCode = row.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(row["ResultStatus"]) : 200;
            string message = row.Table.Columns.Contains("ResultMessage") ? row["ResultMessage"]?.ToString() ?? "Success" : "Success";

            return new ApiResponseModel<bool> { Success = statusCode == 200 || statusCode == 201, Message = message, StatusCode = statusCode };
        }
    }
}
