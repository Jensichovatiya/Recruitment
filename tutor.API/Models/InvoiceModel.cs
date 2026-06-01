using System.Collections.Generic;

namespace tutor.API.Models
{
    public class InvoiceDto
    {
        public string Id { get; set; }
        public string Number { get; set; }
        public string IssuedAt { get; set; }
        public string PeriodStart { get; set; }
        public string PeriodEnd { get; set; }
        public string Status { get; set; }
        public string PaidAt { get; set; }
        
        public string RecipientName { get; set; }
        public string RecipientGstin { get; set; }
        public string RecipientPan { get; set; }
        public string RecipientState { get; set; }
        
        public string SupplierName { get; set; } = "Tracket Technologies Pvt Ltd";
        public string SupplierGstin { get; set; } = "27AAACT5678G1Z3";
        public string SupplierState { get; set; } = "Maharashtra";
        
        public List<InvoiceLineDto> Lines { get; set; } = new List<InvoiceLineDto>();
        
        public decimal TaxableValue { get; set; }
        public decimal Cgst { get; set; }
        public decimal Sgst { get; set; }
        public decimal Igst { get; set; }
        public decimal TdsWithheld { get; set; }
        public decimal Total { get; set; }
        public decimal NetPayable { get; set; }
        public string PlaceOfSupply { get; set; }
        public bool IsInterState { get; set; }
    }

    public class InvoiceLineDto
    {
        public string Description { get; set; }
        public string Hsn { get; set; } = "999293";
        public int Qty { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal Amount { get; set; }
    }
}
