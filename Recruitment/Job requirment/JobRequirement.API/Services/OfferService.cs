using System.Data;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class OfferService : IOfferService
    {
        private readonly GeneralFunctions _gf;

        public OfferService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<OfferResponse>> GetOfferById(long offerId)
        {
            try
            {
                string query = $"EXEC USP_GetOfferById @OfferId={offerId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<OfferResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                OfferResponse details = null;

                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<OfferResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<OfferResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<OfferResponse> { Success = false, Message = "Error fetching offer", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<OfferResponse>> GetLatestOfferByCandidateId(long candidateId)
        {
            try
            {
                string query = $"EXEC USP_GetLatestOfferByCandidateId @CandidateId={candidateId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<OfferResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                OfferResponse details = null;

                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<OfferResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<OfferResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<OfferResponse> { Success = false, Message = "Error fetching latest offer", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<OfferResponse>> AddEditOffer(OfferRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditOffer @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<OfferResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                OfferResponse data = null;

                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    data = DataRowToObject.CreateItemFromRow<OfferResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<OfferResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<OfferResponse> { Success = false, Message = "Error saving offer", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteOffer(long offerId)
        {
            try
            {
                string query = $"EXEC USP_DeleteOffer @OfferId={offerId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", Data = false, StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                return new ApiResponseModel<bool>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = statusCode == 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting offer", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }
    }
}
