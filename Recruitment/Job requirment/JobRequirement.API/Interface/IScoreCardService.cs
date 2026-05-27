using System.Threading.Tasks;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IScoreCardService
    {
        Task<int> SaveScoreCard(int jobId, string schema);
        Task<string> LoadScoreCard(int jobId);
    }
}
