using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class InvoiceService : IInvoiceService
    {
        private readonly GeneralFunctions _gf;

        public InvoiceService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<List<InvoiceDto>>> GetInvoices(int tutorId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "TutorID", tutorId } };
                return await _gf.ExecuteReaderAndParseAsync<List<InvoiceDto>>("USP_Invoice_GetAll", parameters);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<InvoiceDto>>
                {
                    Success = false,
                    Message = "Error fetching invoices",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }
    }
}
