using System;
using System.Collections.Generic;
using System.Data;
using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class ScoreCardService : IScoreCardService
    {
        private readonly GeneralFunctions _gf;

        public ScoreCardService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<int> SaveScoreCard(int jobId, string schema)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "JobId", jobId },
                    { "ScoreCardSchema", schema }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_SaveJobScoreCard", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return 0;
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                return statusCode;
            }
            catch (Exception ex)
            {
                Console.WriteLine("Error in SaveScoreCard: " + ex.Message);
                return 0;
            }
        }

        public async Task<string> LoadScoreCard(int jobId)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "JobId", jobId }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_GetJobScoreCard", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return null;
                }

                var row = ds.Tables[0].Rows[0];
                return row["ScoreCardSchema"]?.ToString();
            }
            catch (Exception ex)
            {
                Console.WriteLine("Error in LoadScoreCard: " + ex.Message);
                return null;
            }
        }
    }
}
