using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface IInvoiceService
    {
        Task<ApiResponseModel<List<InvoiceDto>>> GetInvoices(int tutorId);
    }
}
