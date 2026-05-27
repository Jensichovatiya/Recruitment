using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;
using tutor.API.Helper;
using System.Collections.Generic;
using System.Data;
using System;

namespace tutor.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StudentController : ControllerBase
    {
        private readonly GeneralFunctions _gf;

        public StudentController(GeneralFunctions gf)
        {
            _gf = gf;
        }

        [HttpGet("GetActivity/{candidateId}")]
        public async Task<IActionResult> GetActivityAsync(int candidateId)
        {
            try
            {
                string query = $"EXEC USP_Student_GetActivity @CandidateID={candidateId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                    return BadRequest(new { success = false, message = "No response from database" });

                List<dynamic> list = new List<dynamic>();
                if (ds.Tables.Count > 1)
                {
                    foreach (DataRow row in ds.Tables[1].Rows)
                    {
                        list.Add(new {
                            id = row["Id"].ToString(),
                            type = row["Type"].ToString(),
                            label = row["Label"].ToString(),
                            detail = row["Detail"].ToString(),
                            at = row["At"].ToString()
                        });
                    }
                }

                return Ok(new { success = true, data = list });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        private Dictionary<string, object> RowToDictionary(DataRow row)
        {
            var dict = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
            if (row != null)
            {
                foreach (DataColumn col in row.Table.Columns)
                {
                    dict[col.ColumnName] = row[col] == DBNull.Value ? null : row[col];
                }
            }
            return dict;
        }

        private List<Dictionary<string, object>> TableToDictionaryList(DataTable dt)
        {
            var list = new List<Dictionary<string, object>>();
            if (dt != null)
            {
                foreach (DataRow row in dt.Rows)
                {
                    list.Add(RowToDictionary(row));
                }
            }
            return list;
        }

        [HttpGet("GetDashboard/{candidateId}")]
        public async Task<IActionResult> GetDashboardAsync(int candidateId)
        {
            try
            {
                string query = $"EXEC USP_Candidate_GetDashboardData @CandidateID={candidateId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count < 6)
                    return BadRequest(new { success = false, message = "No response or incomplete data from database" });

                var profile = ds.Tables[1].Rows.Count > 0 ? RowToDictionary(ds.Tables[1].Rows[0]) : null;
                var stats = ds.Tables[2].Rows.Count > 0 ? RowToDictionary(ds.Tables[2].Rows[0]) : null;
                var enrolledCourses = TableToDictionaryList(ds.Tables[3]);

                int practiceStreak = 0;
                if (ds.Tables[4].Rows.Count > 0)
                {
                    practiceStreak = Convert.ToInt32(ds.Tables[4].Rows[0]["PracticeStreak"]);
                }

                var recommendedTests = TableToDictionaryList(ds.Tables[5]);

                return Ok(new {
                    success = true,
                    data = new {
                        profile = profile,
                        stats = stats,
                        enrolledCourses = enrolledCourses,
                        practiceStreak = practiceStreak,
                        recommendedTests = recommendedTests
                    }
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }
    }
}
